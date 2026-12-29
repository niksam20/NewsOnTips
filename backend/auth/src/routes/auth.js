const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

const router = express.Router();
const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isEmail = (value) => isText(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const normalize = (email) => email.trim().toLowerCase();

function session(user) {
  return {
    token: jwt.sign({}, config.jwtSecret, { subject: user.id, expiresIn: '7d' }),
    user: { name: user.name, email: user.email },
  };
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!isText(name)) return res.status(400).json({ field: 'name', error: 'Name is required' });
  if (!isEmail(email)) return res.status(400).json({ field: 'email', error: 'A valid email is required' });
  // bcrypt ignores everything after 72 bytes.
  if (!isText(password) || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ field: 'password', error: 'Password must be 8 to 72 characters' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: normalize(email), passwordHash });
    res.status(201).json(session(user));
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ field: 'email', error: 'This email already has an account. Log in instead.' });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!isText(email) || !isText(password)) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const user = await User.findOne({ email: normalize(email) });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Incorrect email or password' });
  }
  res.json(session(user));
});

module.exports = router;
