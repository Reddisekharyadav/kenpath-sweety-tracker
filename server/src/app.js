const express = require('express');
const cors = require('cors');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get('/health', (req, res) => res.json({ ok: true }));
  app.use('/auth', require('./routes/auth'));
  app.use('/readings', require('./routes/readings'));
  app.use('/reports', require('./routes/reports'));
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
  return app;
}
module.exports = { createApp };
