const validator = require('validator');
const log = require('../utils/logger');
function invalid(res, details) {
  log('validation_failed', { status: 400 });
  return res.status(400).json({ error: 'Validation failed', details });
}
function object(data) { return data && typeof data === 'object' && !Array.isArray(data); }
function userValidation(data, signup) {
  if (!object(data)) return ['Request body must be an object'];
  const errors = [];
  const allowed = signup ? ['username', 'email', 'password'] : ['username', 'email', 'password'];
  for (const key of Object.keys(data)) if (!allowed.includes(key)) errors.push(`${key} is not allowed`);
  if (signup || data.username !== undefined) {
    if (typeof data.username !== 'string' || !/^[A-Za-z0-9_]{3,40}$/.test(data.username)) errors.push('username must be 3-40 letters, numbers or underscores');
  }
  if (signup || data.email !== undefined) {
    if (typeof data.email !== 'string' || data.email.length > 254 || !validator.isEmail(data.email)) errors.push('valid email required');
  }
  if (!signup && !data.username && !data.email) errors.push('username or email required');
  if (typeof data.password !== 'string' || (signup ? data.password.length < 8 : !data.password.length) || Buffer.byteLength(data.password || '', 'utf8') > 72) errors.push('password must be 8-72 UTF-8 bytes for signup; login requires a password');
  return errors;
}
const fields = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];
function employeeValidation(data, partial = false) {
  if (!object(data)) return ['Request body must be an object'];
  const errors = [];
  if (!partial) for (const key of fields) if (data[key] === undefined || data[key] === null || data[key] === '') errors.push(`${key} is required`);
  for (const key of Object.keys(data)) if (!fields.includes(key)) errors.push(`${key} is not allowed`);
  for (const key of ['first_name', 'last_name', 'position', 'department']) {
    const max = ['first_name', 'last_name'].includes(key) ? 80 : 100;
    if (data[key] !== undefined && (typeof data[key] !== 'string' || !data[key].trim() || data[key].length > max)) errors.push(`${key} must be a nonempty string (max ${max})`);
  }
  if (data.email !== undefined && (typeof data.email !== 'string' || data.email.length > 254 || !validator.isEmail(data.email))) errors.push('invalid employee email');
  if (data.salary !== undefined && (typeof data.salary !== 'number' || !Number.isFinite(data.salary) || data.salary < 0 || data.salary > 1000000000)) errors.push('salary must be a number between 0 and 1000000000');
  if (data.date_of_joining !== undefined && (typeof data.date_of_joining !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(data.date_of_joining) || !validator.isISO8601(data.date_of_joining, { strict: true }))) errors.push('date_of_joining must be valid YYYY-MM-DD');
  return errors;
}
module.exports = { invalid, userValidation, employeeValidation, validId: value => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value) };
