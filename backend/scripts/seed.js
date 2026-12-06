// Disposable local marking accounts only. Never use these credentials on a real service.
const sharp = require('sharp');
const base = process.env.SEED_API_URL || 'http://localhost:3000/api/v1';
const password = process.env.DEMO_PASSWORD;
if (!password || password.length < 8) throw new Error('Set DEMO_PASSWORD to a local test password of at least 8 characters');
async function request(path, method, body, token) {
  const multipart = body instanceof FormData;
  const response = await fetch(base + path, { method, headers: { ...(multipart ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? (multipart ? body : JSON.stringify(body)) : undefined });
  const data = await response.json();
  if (!response.ok && response.status !== 409) throw new Error(`${response.status}: ${data.error}`);
  return data;
}
async function main() {
  for (const [username, records] of [
    ['student_a', [
      ['Maya', 'Chen', 'Engineering', 'Frontend Developer', 82000, '2025-06-16', '#4d779c'],
      ['Jordan', 'Reed', 'Design', 'Product Designer', 78000, '2024-09-09', '#4f8d7c'],
      ['Priya', 'Shah', 'Engineering', 'Backend Developer', 91000, '2025-02-03', '#937590'],
    ]],
    ['student_b', [
      ['Alex', 'Morgan', 'Engineering', 'Developer', 76000, '2025-04-14', '#a88154'],
      ['Sam', 'Taylor', 'Operations', 'Operations Manager', 88000, '2024-11-11', '#577b85'],
    ]],
  ]) {
    await request('/user/signup', 'POST', { username, email: `${username}@example.com`, password });
    const { token } = await request('/user/login', 'POST', { username, password });
    const existing = await request('/emp/employees', 'GET', null, token);
    for (const [first_name, last_name, department, position, salary, date_of_joining, color] of records) {
      if (existing.some(employee => employee.email === `${first_name.toLowerCase()}.${last_name.toLowerCase()}@example.com`)) continue;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${color}"/><circle cx="150" cy="110" r="54" fill="#e7eef5"/><ellipse cx="150" cy="290" rx="103" ry="105" fill="#e7eef5"/></svg>`;
      const png = await sharp(Buffer.from(svg)).png().toBuffer();
      const form = new FormData();
      for (const [key, value] of Object.entries({ first_name, last_name, department, position, salary, date_of_joining, email: `${first_name.toLowerCase()}.${last_name.toLowerCase()}@example.com` })) form.append(key, String(value));
      form.append('profile_picture', new Blob([png], { type: 'image/png' }), 'sample-profile.png');
      await request('/emp/employees', 'POST', form, token);
    }
    console.log(`Ready: ${username} (local demonstration data)`);
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
