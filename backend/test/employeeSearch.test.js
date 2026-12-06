const { test } = require('node:test');
const assert = require('node:assert/strict');
const employeeSearch = require('../src/utils/employeeSearch');

test('search always uses the authenticated owner and combines both filters', () => {
  const { filter, errors } = employeeSearch({ department: 'Engineering', position: 'Developer' }, 'user-a');
  assert.deepEqual(errors, []);
  assert.equal(filter.user, 'user-a');
  assert.equal(filter.department.$regex, 'Engineering');
  assert.equal(filter.position.$regex, 'Developer');
  assert.equal(filter.position.$options, 'i');
  assert.deepEqual(employeeSearch({}, 'user-b').filter, { user: 'user-b' });
});

test('regex punctuation searches for literal text', () => {
  const { filter } = employeeSearch({ position: 'Dev.*(Lead)' }, 'user-a');
  const pattern = new RegExp(filter.position.$regex, filter.position.$options);
  assert.equal(pattern.test('Senior Dev.*(Lead)'), true);
  assert.equal(pattern.test('Developer Lead'), false);
});

test('rejects query operators, repeated values, empty and oversized filters', () => {
  for (const query of [
    { department: { $ne: '' } },
    { position: ['Developer', 'Manager'] },
    { department: ' ' },
    { department: 'a'.repeat(101) },
    { user: 'user-b' },
  ]) {
    assert.ok(employeeSearch(query, 'user-a').errors.length > 0);
  }
});
