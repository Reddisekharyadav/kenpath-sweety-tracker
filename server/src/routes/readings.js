const express = require('express');
const { getPool } = require('../db');
const { validateReading, todayISO } = require('../lib/validation');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const fmt = (r) => ({
  id: r.id,
  date: r.date instanceof Date ? r.date.toISOString().slice(0, 10) : String(r.date).slice(0, 10),
  slot: r.slot,
  value: Number(r.value),
});

// GET /readings?date=YYYY-MM-DD  (defaults to today)
router.get('/', async (req, res, next) => {
  try {
    const date = req.query.date || todayISO();
    const { rows } = await getPool().query(
      'SELECT * FROM readings WHERE user_id=$1 AND date=$2 ORDER BY id', [req.user.id, date]);
    res.json({ date, readings: rows.map(fmt) });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, value } = validateReading(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    const { rows: existing } = await getPool().query(
      'SELECT slot FROM readings WHERE user_id=$1 AND date=$2', [req.user.id, value.date]);
    if (existing.length >= 4)
      return res.status(400).json({ errors: { date: 'Maximum 4 readings per day' } });
    if (existing.some((r) => r.slot === value.slot))
      return res.status(409).json({ errors: { slot: 'A reading already exists for this slot on this date' } });
    const { rows } = await getPool().query(
      'INSERT INTO readings (user_id, date, slot, value) VALUES ($1,$2,$3,$4) RETURNING *',
      [req.user.id, value.date, value.slot, value.value]);
    res.status(201).json({ reading: fmt(rows[0]) });
  } catch (e) {
    if (e.code === '23505')
      return res.status(409).json({ errors: { slot: 'A reading already exists for this slot on this date' } });
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { errors, value } = validateReading(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ errors });
    const { rows } = await getPool().query(
      'UPDATE readings SET date=$1, slot=$2, value=$3 WHERE id=$4 AND user_id=$5 RETURNING *',
      [value.date, value.slot, value.value, req.params.id, req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'Reading not found' });
    res.json({ reading: fmt(rows[0]) });
  } catch (e) {
    if (e.code === '23505')
      return res.status(409).json({ errors: { slot: 'A reading already exists for this slot on this date' } });
    next(e);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await getPool().query(
      'DELETE FROM readings WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
    if (!rowCount) return res.status(404).json({ error: 'Reading not found' });
    res.status(204).end();
  } catch (e) { next(e); }
});

module.exports = router;
