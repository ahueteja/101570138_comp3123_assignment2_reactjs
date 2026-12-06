const jwt = require('jsonwebtoken');
const User = require('../models/User');
const log = require('../utils/logger');
module.exports = async (req, res, next) => {
  const match = /^Bearer (.+)$/i.exec(req.headers.authorization || '');
  if (!match) return res.status(401).json({ error: 'Missing bearer token' });
  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (typeof payload.sub !== 'string' || !/^[a-f0-9]{24}$/i.test(payload.sub)) throw new Error('Invalid subject');
    if (!await User.exists({ _id: payload.sub })) return res.status(401).json({ error: 'Invalid session' });
    req.userId = payload.sub;
    return next();
  } catch (error) {
    if (['MongoServerError', 'MongooseServerSelectionError'].includes(error.name)) return next(error);
    log('authentication_rejected', { reason: error.name === 'TokenExpiredError' ? 'expired' : 'invalid' });
    return res.status(401).json({ error: error.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token' });
  }
};
