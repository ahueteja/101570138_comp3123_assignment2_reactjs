const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const jwt = require('jsonwebtoken');
const sharp = require('sharp');
const base = process.env.API_TEST_URL;

test('live API: authentication, CRUD, search, ownership, images, security and rate limits', { skip: !base }, async () => {
  let checks = 0;
  async function call(method, endpoint, expected, body, token, headers = {}) {
    const multipart = body instanceof FormData;
    const response = await fetch(base + endpoint, {
      method,
      headers: { ...(body && !multipart ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
      body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
    });
    assert.equal(response.status, expected, `${method} ${endpoint}: ${await response.clone().text()}`);
    checks++;
    return { response, data: expected === 204 ? null : await response.json() };
  }
  const suffix = Date.now().toString();
  const password = require('node:crypto').randomBytes(18).toString('hex');
  const users = ['a', 'b'].map(letter => ({ username: `e2e_${letter}_${suffix}`, email: `e2e_${letter}_${suffix}@example.com`, password }));
  const created = [];
  for (const user of users) created.push((await call('POST', '/user/signup', 201, user)).data.user);
  await call('POST', '/user/signup', 409, users[0]);
  await call('POST', '/user/signup', 400, { username: 'x', email: 'bad', password: 'short' });
  await call('POST', '/user/login', 400, { username: { $ne: null }, password });
  await call('POST', '/user/login', 401, { username: users[0].username, password: 'wrong' });
  const a = (await call('POST', '/user/login', 200, { username: users[0].username, password })).data.token;
  const b = (await call('POST', '/user/login', 200, { email: users[1].email, password })).data.token;
  const example = { first_name: 'Test', last_name: 'Employee', email: 'test.employee@example.com', department: 'Engineering', position: 'Developer', salary: 80000, date_of_joining: '2025-01-15' };
  await call('GET', '/emp/employees', 401);
  await call('GET', '/emp/employees', 401, null, 'invalid.token');
  const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: created[0].id, expiresIn: -10, algorithm: 'HS256' });
  await call('GET', '/emp/employees', 401, null, expired);
  await call('POST', '/emp/employees', 400, { ...example, salary: -1 }, a);
  await call('POST', '/emp/employees', 400, { ...example, date_of_joining: '2025-02-30' }, a);
  await call('POST', '/emp/employees', 400, { ...example, user: created[1].id }, a);
  const employeeA = (await call('POST', '/emp/employees', 201, example, a)).data;
  const employeeB = (await call('POST', '/emp/employees', 201, { ...example, first_name: 'Other' }, b)).data;
  assert.equal(employeeA.user, created[0].id);
  assert.equal(employeeB.user, created[1].id);
  for (const [token, mine, theirs] of [[a, employeeA, employeeB], [b, employeeB, employeeA]]) {
    const list = (await call('GET', '/emp/employees', 200, null, token)).data;
    assert.deepEqual(list.map(employee => employee._id), [mine._id]);
    for (const query of ['department=engineering', 'position=develop', 'department=ENGINE&position=dev']) {
      const search = (await call('GET', `/emp/employees/search?${query}`, 200, null, token)).data;
      assert.deepEqual(search.map(employee => employee._id), [mine._id]);
    }
    assert.deepEqual((await call('GET', '/emp/employees/search?department=NoMatch', 200, null, token)).data, []);
    await call('GET', `/emp/employees/${theirs._id}`, 404, null, token);
    await call('PUT', `/emp/employees/${theirs._id}`, 404, { salary: 1 }, token);
    await call('DELETE', `/emp/employees?eid=${theirs._id}`, 404, null, token);
  }
  await call('GET', '/emp/employees/not-an-id', 400, null, a);
  await call('GET', '/emp/employees/000000000000000000000000', 404, null, a);
  await call('GET', '/emp/employees/search?department[$ne]=x', 400, null, a);
  await call('GET', '/emp/employees/search?position=a&position=b', 400, null, a);
  await call('GET', '/emp/employees/search?user=other', 400, null, a);
  assert.deepEqual((await call('GET', '/emp/employees/search?position=.*', 200, null, a)).data, []);
  const image = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#306ca0' } }).png().toBuffer();
  function multipart(buffer, type, name = 'picture.png', fields = {}) {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.append(key, String(value));
    form.append('profile_picture', new Blob([buffer], { type }), name);
    return form;
  }
  const withPicture = (await call('POST', '/emp/employees', 201, multipart(image, 'image/png', '../../unsafe.png', example), a)).data;
  assert.match(withPicture.profile_picture, /^\/uploads\/[a-f0-9-]+\.webp$/);
  let pictureResponse = await fetch(new URL(withPicture.profile_picture, base));
  assert.equal(pictureResponse.status, 200);
  assert.match(pictureResponse.headers.get('content-type'), /image\/webp/);
  assert.equal(pictureResponse.headers.get('cross-origin-resource-policy'), 'cross-origin');
  await call('PUT', `/emp/employees/${withPicture._id}`, 400, multipart(Buffer.from('not an image'), 'text/plain', 'bad.txt'), a);
  await call('PUT', `/emp/employees/${withPicture._id}`, 400, multipart(Buffer.from('<script>bad</script>'), 'image/png'), a);
  await call('PUT', `/emp/employees/${withPicture._id}`, 400, multipart(Buffer.alloc(2 * 1024 * 1024 + 1), 'image/png'), a);
  const updated = (await call('PUT', `/emp/employees/${withPicture._id}`, 200, multipart(image, 'image/png', 'replacement.png', { salary: 95000 }), a)).data;
  assert.equal(updated.salary, 95000);
  assert.notEqual(updated.profile_picture, withPicture.profile_picture);
  assert.equal((await fetch(new URL(withPicture.profile_picture, base))).status, 404);
  await call('PUT', `/emp/employees/${employeeA._id}`, 200, { position: 'Senior Developer' }, a);
  const cors = await fetch(base + '/emp/employees', { method: 'OPTIONS', headers: { Origin: 'http://localhost:8080', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'Authorization' } });
  assert.equal(cors.headers.get('access-control-allow-origin'), 'http://localhost:8080');
  assert.match(cors.headers.get('access-control-allow-headers'), /Authorization/);
  const disallowed = await fetch(base + '/emp/employees', { method: 'OPTIONS', headers: { Origin: 'https://untrusted.example', 'Access-Control-Request-Method': 'GET' } });
  assert.notEqual(disallowed.headers.get('access-control-allow-origin'), 'https://untrusted.example');
  assert.ok(pictureResponse.headers.get('x-content-type-options'));
  for (const [employee, token] of [[employeeA, a], [employeeB, b], [updated, a]]) await call('DELETE', `/emp/employees?eid=${employee._id}`, 204, null, token);
  assert.equal((await fetch(new URL(updated.profile_picture, base))).status, 404);
  let limited = false;
  for (let attempt = 0; attempt < 16; attempt++) {
    const response = await fetch(base + '/user/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: users[0].username, password: 'wrong' }) });
    if (response.status === 429) { limited = true; assert.ok(response.headers.get('retry-after')); break; }
    assert.equal(response.status, 401);
  }
  assert.ok(limited, 'Authentication must return 429 after the configured limit');
  console.log(`Verified ${checks} API responses plus ownership, image lifecycle, CORS, Helmet and rate-limit assertions.`);
});
