require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const { createApp } = require('./app');
const { initDb } = require('./db');

const port = process.env.PORT || 4000;
initDb()
  .then(() => createApp().listen(port, () => console.log(`Sweety API on http://localhost:${port}`)))
  .catch((e) => { console.error('DB init failed', e); process.exit(1); });
