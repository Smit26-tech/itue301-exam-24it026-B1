const express = require('express');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');

const router = express.Router();

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, phone, address, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  const existing = await Customer.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  const assignedRole = role === 'agent' ? 'agent' : 'customer';

  const user = await Customer.create({
    name,
    email,
    password,
    phone,
    address,
    role: assignedRole,
  });

  const token = signToken(user);
  res.status(201).json({
    token,
    user: sanitizeUser(user),
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = signToken(user);
  res.json({
    token,
    user: sanitizeUser(user),
  });
});

// GET /api/auth/me
router.get('/me', authGuard, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;
