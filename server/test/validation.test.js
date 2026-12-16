const { test } = require('node:test');
const assert = require('node:assert');
const { validateReading } = require('../src/lib/validation');
const now = new Date('2026-12-16T10:00:00Z');

test('accepts a valid reading', () => {
  const { errors, value } = validateReading({ date: '2026-12-16', slot: 'morning_fasting', value: 110 }, now);
  assert.deepEqual(errors, {});
  assert.equal(value.value, 110);
});
test('value required, integer, 40-600', () => {
  assert.match(validateReading({ date: '2026-12-16', slot: 'after_lunch' }, now).errors.value, /required/);
  assert.match(validateReading({ date: '2026-12-16', slot: 'after_lunch', value: 110.5 }, now).errors.value, /whole/);
  assert.match(validateReading({ date: '2026-12-16', slot: 'after_lunch', value: 39 }, now).errors.value, /40 and 600/);
  assert.match(validateReading({ date: '2026-12-16', slot: 'after_lunch', value: 601 }, now).errors.value, /40 and 600/);
});
test('rejects future date and bad slot', () => {
  assert.match(validateReading({ date: '2026-12-17', slot: 'after_lunch', value: 110 }, now).errors.date, /future/);
  assert.match(validateReading({ date: '2026-12-16', slot: 'midnight', value: 110 }, now).errors.slot, /must be one of/);
});
