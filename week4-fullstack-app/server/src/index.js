const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { initDatabase } = require('./config/db');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT || 5000);

async function start() {
  const dbInfo = await initDatabase();
  const app = createApp();

  const server = app.listen(PORT, () => {
    console.log(`ScholarSync API listening on http://localhost:${PORT}`);
    if (dbInfo.driver === 'mysql') {
      console.log(`Database connected: MySQL (${process.env.DB_NAME || 'scholarsync_sms_db'})`);
    } else {
      console.log(
        `Database running in seeded in-memory mode${dbInfo.error ? ` (MySQL unavailable: ${dbInfo.error})` : ''}`
      );
    }
  });

  process.on('SIGINT', () => server.close(() => process.exit(0)));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
