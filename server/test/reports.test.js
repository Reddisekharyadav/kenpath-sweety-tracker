const { test } = require('node:test');
const assert = require('node:assert');
const { summarise, monthRange, previousMonthRange } = require('../src/lib/reports');

test('summarise highest/lowest/average 1 decimal/count', () => {
  assert.deepEqual(summarise([{ value: 100 }, { value: 141 }, { value: 90 }]),
    { count: 3, highest: 141, lowest: 90, average: 110.3 });
});
test('summarise empty state', () => {
  assert.deepEqual(summarise([]), { count: 0, highest: null, lowest: null, average: null });
});
test('month-to-date and previous month ranges', () => {
  assert.deepEqual(monthRange('2026-12-16'), { start: '2026-12-01', end: '2026-12-16' });
  assert.deepEqual(previousMonthRange('2026-12-16'), { start: '2026-11-01', end: '2026-11-30' });
  assert.deepEqual(previousMonthRange('2027-01-05'), { start: '2026-12-01', end: '2026-12-31' });
});
