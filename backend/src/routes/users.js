const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { invalid, userValidation } = require('../middleware/validate');
const log = require('../utils/logger');
router.post('/signup', async (req, res, next) => {
  try {
    const errors = userValidation(req.body, true);
    if (errors.length) return invalid(res, errors);
    const username = req.body.username.trim();
    const email = req.body.email.toLowerCase().trim();
    if (await User.exists({ $or: [{ username }, { email }] })) return res.status(409).json({ error: 'Username or email already exists' });
    const password = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({ username, email, password });
    log('signup_success', { userId: user.id });
    res.status(201).json({ message: 'User created', user: { id: user.id, username, email } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: 'Username or email already exists' });
    next(error);
  }
});
router.post('/login', async (req, res, next) => {
  try {
    const errors = userValidation(req.body, false);
    if (errors.length) return invalid(res, errors);
    const selector = req.body.email ? { email: req.body.email.toLowerCase().trim() } : { username: req.body.username.trim() };
    const user = await User.findOne(selector).select('+password');
    if (!user || !await bcrypt.compare(req.body.password, user.password)) {
      log('login_failed');
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const ttl = Number(process.env.JWT_TTL_SECONDS || 3600);
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: ttl, algorithm: 'HS256' });
    log('login_success', { userId: user.id });
    res.json({ message: 'Login successful', token, token_type: 'Bearer', expires_in: ttl, user: { id: user.id, username: user.username, email: user.email } });
  } catch (error) { next(error); }
});
module.exports = router;
