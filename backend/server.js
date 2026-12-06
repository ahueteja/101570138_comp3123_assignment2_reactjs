require('dotenv').config();
const app = require('./app');
const connectDB = require('./src/config/db');
const log = require('./src/utils/logger');
const port = Number(process.env.PORT) || 3000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Configure JWT_SECRET (32+ characters)');
  process.exit(1);
}
connectDB().then(() => {
  app.listen(port, '0.0.0.0', () => log('server_started', { port }));
}).catch(() => { console.error('MongoDB connection failed. Check MONGODB_URI and database availability.'); process.exit(1); });
