require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const multer = require('multer');
const log = require('./src/utils/logger');
const { directory } = require('./src/middleware/upload');
const app = express();
// The Docker nginx proxy does not set X-Forwarded-For. Trust only an explicitly configured proxy.
app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:8080', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use((req, res, next) => {
  res.on('finish', () => log('request', { method: req.method, path: req.path, status: res.statusCode }));
  next();
});
app.use(express.json({ limit: '50kb' }));
app.use('/uploads', express.static(directory, { dotfiles: 'deny', index: false }));
app.get('/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', service: 'COMP3123 Assignment2 API', database: connected ? 'connected' : 'disconnected', timestamp: new Date().toISOString() });
});
app.use('/api/v1/user', rateLimit({
  windowMs: Number(process.env.AUTH_RATE_WINDOW_MS || 900000),
  limit: Number(process.env.AUTH_RATE_LIMIT || 15),
  standardHeaders: 'draft-7', legacyHeaders: false,
  handler: (_req, res) => { log('rate_limit_exceeded', { status: 429 }); res.status(429).json({ error: 'Too many authentication attempts. Please wait and try again.' }); },
}));
app.use('/api/v1/user', require('./src/routes/users'));
app.use('/api/v1/emp', require('./src/routes/employees'));
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((error, _req, res, _next) => {
  log('api_error', { type: error.name || 'Error' });
  if (error instanceof multer.MulterError) return res.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? 'Profile picture must be 2 MB or smaller' : 'Invalid upload: send one profile_picture and valid text fields' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large' });
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ error: 'Malformed JSON' });
  if (error.status === 400) return res.status(400).json({ error: error.message });
  if (['ValidationError', 'CastError', 'StrictModeError'].includes(error.name)) return res.status(400).json({ error: 'Invalid request data' });
  res.status(500).json({ error: 'Internal server error' });
});
module.exports = app;
