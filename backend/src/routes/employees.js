const express = require('express');
const Employee = require('../models/Employee');
const auth = require('../middleware/auth');
const { invalid, employeeValidation, validId } = require('../middleware/validate');
const { upload, storePicture, removePicture } = require('../middleware/upload');
const employeeSearch = require('../utils/employeeSearch');
const log = require('../utils/logger');
const router = express.Router();
router.use(auth);
const run = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const ownedEmployee = run(async (req, res, next) => {
  const id = req.params.eid || req.query.eid;
  if (!validId(id)) return invalid(res, ['invalid employee ID']);
  req.employee = await Employee.findOne({ _id: id, user: req.userId });
  if (!req.employee) {
    log('ownership_or_not_found', { userId: req.userId, status: 404 });
    return res.status(404).json({ error: 'Employee not found or inaccessible' });
  }
  next();
});
function normalize(req, _res, next) {
  if (req.is('multipart/form-data') && typeof req.body.salary === 'string' && req.body.salary.trim()) req.body.salary = Number(req.body.salary);
  next();
}
router.get('/employees', run(async (req, res) => {
  res.json(await Employee.find({ user: req.userId }).sort({ created_at: -1 }));
}));
// This route must precede /employees/:eid.
router.get('/employees/search', run(async (req, res) => {
  const { filter, errors } = employeeSearch(req.query, req.userId);
  if (errors.length) return invalid(res, errors);
  res.json(await Employee.find(filter).sort({ created_at: -1 }));
}));
router.post('/employees', upload, normalize, run(async (req, res) => {
  const errors = employeeValidation(req.body);
  if (errors.length) return invalid(res, errors);
  const picture = await storePicture(req.file);
  try {
    const employee = await Employee.create({ ...req.body, user: req.userId, profile_picture: picture });
    log('employee_created', { employeeId: employee.id, userId: req.userId });
    res.status(201).json(employee);
  } catch (error) { await removePicture(picture); throw error; }
}));
router.get('/employees/:eid', ownedEmployee, (req, res) => res.json(req.employee));
// Check ownership before accepting an uploaded replacement.
router.put('/employees/:eid', ownedEmployee, upload, normalize, run(async (req, res) => {
  const errors = employeeValidation(req.body, true);
  if (!Object.keys(req.body).length && !req.file) errors.push('at least one field or picture is required');
  if (errors.length) return invalid(res, errors);
  const picture = await storePicture(req.file);
  const previousPicture = req.employee.profile_picture;
  try {
    Object.assign(req.employee, req.body);
    if (picture) req.employee.profile_picture = picture;
    await req.employee.save();
  } catch (error) { await removePicture(picture); throw error; }
  if (picture) await removePicture(previousPicture);
  log('employee_updated', { employeeId: req.employee.id, userId: req.userId });
  res.json(req.employee);
}));
router.delete('/employees', ownedEmployee, run(async (req, res) => {
  await req.employee.deleteOne();
  await removePicture(req.employee.profile_picture);
  log('employee_deleted', { employeeId: req.employee.id, userId: req.userId });
  res.status(204).end();
}));
module.exports = router;
