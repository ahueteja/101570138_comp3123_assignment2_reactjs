import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const file = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(file)) {
  console.log('.env already exists; it has been preserved.');
} else {
  const values = `DEMO_PASSWORD=${randomBytes(18).toString('hex')}\nMONGODB_URI=mongodb://mongo:27017/comp3123_assignment2
JWT_SECRET=${randomBytes(48).toString('hex')}
CORS_ORIGIN=http://localhost:8080
AUTH_RATE_LIMIT=15
AUTH_RATE_WINDOW_MS=900000
MONGO_EXPRESS_USER=viewer
MONGO_EXPRESS_PASSWORD=${randomBytes(18).toString('hex')}
`;
  writeFileSync(file, values, { mode: 0o600, flag: 'wx' });
  console.log('Created private .env with random secrets. Do not submit or commit it.');
}
