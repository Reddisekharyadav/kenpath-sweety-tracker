// Pure report aggregation over reading rows [{date, slot, value}].
function summarise(rows) {
  if (!rows.length) return { count: 0, highest: null, lowest: null, average: null };
  const values = rows.map((r) => Number(r.value));
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    count: values.length,
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round(avg * 10) / 10,
  };
}

function monthRange(dateISO) {
  const [y, m] = dateISO.split('-').map(Number);
  const start = `${y}-${String(m).padStart(2, '0')}-01`;
  return { start, end: dateISO }; // month-to-date
}

function previousMonthRange(dateISO) {
  const [y, m] = dateISO.split('-').map(Number);
  const prev = new Date(Date.UTC(y, m - 2, 1));
  const start = prev.toISOString().slice(0, 10);
  const end = new Date(Date.UTC(y, m - 1, 0)).toISOString().slice(0, 10);
  return { start, end };
}

module.exports = { summarise, monthRange, previousMonthRange };
