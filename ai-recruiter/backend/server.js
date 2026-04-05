const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// In-memory storage for demo purposes
const users = [
  {
    id: 1,
    name: 'Test Company',
    email: 'test@company.com',
    password: 'password123',
    role: 'company_admin'
  },
  {
    id: 2,
    name: 'Demo Company',
    email: 'demo@company.com',
    password: 'demo123',
    role: 'company_admin'
  }
];

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'AI Recruiting Platform API' });
});

// Auth routes
app.post('/api/auth/company/register', (req, res) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  const existingUser = users.find(user => user.email === email);
  if (existingUser) {
    return res.status(400).json({ error: 'User already exists' });
  }

  // Create new user
  const newUser = {
    id: users.length + 1,
    name,
    email,
    password, // In production, hash this!
    role: 'company_admin'
  };

  users.push(newUser);

  res.json({
    message: 'Registration successful',
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    }
  });
});

app.post('/api/auth/company/login', (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Simple token for demo (in production, use JWT)
  const token = Buffer.from(`${user.id}:${user.email}`).toString('base64');

  res.json({
    message: 'Login successful',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token: token
  });
});

app.post('/api/auth/refresh', (req, res) => {
  // Simple refresh for demo
  res.json({ message: 'Token refresh - not fully implemented yet' });
});

app.post('/api/auth/candidate/verify', (req, res) => {
  res.json({ message: 'Candidate verification - not implemented yet' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
});