const express = require('express');
const { getPool } = require('../db');
const { todayISO } = require('../lib/validation');
const { summarise, monthRange, previousMonthRange } = require('../lib/reports');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

async function fetchRange(userId, start, end) {
  const { rows } = await getPool().query(
    'SELECT * FROM readings WHERE user_id=$1 AND date >= $2 AND date <= $3 ORDER BY date, id',
    [userId, start, end]);
  return rows.map((r) => ({
    id: r.id,
    date: r.date instanceof Date ? r.date.toISOString().slice(0, 10) : String(r.date).slice(0, 10),
    slot: r.slot, value: Number(r.value),
  }));
}

// GET /reports?date=YYYY-MM-DD -> daily, month-to-date, previous-month
router.get('/', async (req, res, next) => {
  try {
    const date = req.query.date || todayISO();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
      return res.status(400).json({ errors: { date: 'Date must be YYYY-MM-DD' } });
    const mtd = monthRange(date);
    const prev = previousMonthRange(date);
    const [dailyRows, mtdRows, prevRows] = await Promise.all([
      fetchRange(req.user.id, date, date),
      fetchRange(req.user.id, mtd.start, mtd.end),
      fetchRange(req.user.id, prev.start, prev.end),
    ]);
    res.json({
      date,
      daily: { ...summarise(dailyRows), readings: dailyRows },
      monthToDate: { ...summarise(mtdRows), from: mtd.start, to: mtd.end },
      monthly: { ...summarise(prevRows), from: prev.start, to: prev.end },
    });
  } catch (e) { next(e); }
});

module.exports = router;
