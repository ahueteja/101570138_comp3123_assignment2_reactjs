const fs = require('node:fs');
const path = require('node:path');
const directory = path.join(__dirname, '../../logs');
fs.mkdirSync(directory, { recursive: true });
// Callers pass event names and safe metadata only; never bodies or credentials.
function log(event, metadata = {}) {
  const line = JSON.stringify({ timestamp: new Date().toISOString(), event, ...metadata });
  fs.appendFileSync(path.join(directory, 'application.log'), line + '\n');
  console.info(line);
}
module.exports = log;
