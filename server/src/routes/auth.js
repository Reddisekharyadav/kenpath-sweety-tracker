const express = require('express');
const bcrypt = require('bcryptjs');
const { getPool } = require('../db');
const { validateAuth } = require('../lib/validation');
const { sign } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const errors = validateAuth(req.body, { requireName: true });
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    const { name, email, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await getPool().query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email',
      [name.trim(), email.toLowerCase(), hash]
    );
    res.status(201).json({ token: sign(rows[0]), user: rows[0] });
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ errors: { email: 'Email already registered' } });
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const errors = validateAuth(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    const { email, password } = req.body;
    const { rows } = await getPool().query('SELECT * FROM users WHERE email=$1', [email.toLowerCase()]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ error: 'Invalid email or password' });
    const safe = { id: user.id, name: user.name, email: user.email };
    res.json({ token: sign(safe), user: safe });
  } catch (e) { next(e); }
});

module.exports = router;
