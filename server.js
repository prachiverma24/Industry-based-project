import jsonServer from 'json-server';

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

// Custom middleware for authentication
server.use(jsonServer.bodyParser);

// CORS middleware
server.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Mock authentication endpoints
server.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Simple mock authentication
  const db = router.db;
  const user = db.get('users').find({ email }).value();
  
  if (!user) {
    // Auto-register if user doesn't exist (for demo purposes)
    const newUser = {
      id: Date.now(),
      name: email.split('@')[0],
      email,
      password
    };
    db.get('users').push(newUser).write();
    
    return res.status(200).json({
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
      token: 'mock-token-' + newUser.id
    });
  }
  
  if (user.password !== password) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  res.status(200).json({
    user: { id: user.id, name: user.name, email: user.email },
    token: 'mock-token-' + user.id
  });
});

server.post('/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  
  const db = router.db;
  const existingUser = db.get('users').find({ email }).value();
  
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  const newUser = {
    id: Date.now(),
    name,
    email,
    password
  };
  
  db.get('users').push(newUser).write();
  
  res.status(201).json({
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
    token: 'mock-token-' + newUser.id
  });
});

server.get('/auth/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  const userId = parseInt(token.replace('mock-token-', ''));
  const db = router.db;
  const user = db.get('users').find({ id: userId }).value();
  
  if (!user) {
    return res.status(401).json({ message: 'Invalid token' });
  }
  
  res.status(200).json({
    id: user.id,
    name: user.name,
    email: user.email
  });
});

// Use default middleware
server.use(middlewares);

// Use router
server.use(router);

// Start server
const PORT = 3001;
server.listen(PORT, () => {
  console.log(`🚀 Mock API Server is running on http://localhost:${PORT}`);
  console.log(`📚 Database: db.json`);
  console.log('\nAvailable endpoints:');
  console.log('  POST   /auth/login');
  console.log('  POST   /auth/register');
  console.log('  GET    /auth/me');
  console.log('  GET    /posts');
  console.log('  GET    /posts/:id');
  console.log('  POST   /posts');
  console.log('  PATCH  /posts/:id');
  console.log('  DELETE /posts/:id');
  console.log('  GET    /comments');
  console.log('  GET    /comments?postId=:id');
  console.log('  POST   /comments');
  console.log('  PATCH  /comments/:id');
  console.log('  DELETE /comments/:id');
});
