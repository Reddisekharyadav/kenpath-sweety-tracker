const SLOTS = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
const SLOT_LABELS = {
  morning_fasting: 'Morning fasting',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

function todayISO(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

// Returns { errors: {field: message}, value: {date, slot, value} }
function validateReading(input = {}, now = new Date()) {
  const errors = {};
  const { date, slot } = input;
  let { value } = input;

  if (!date) errors.date = 'Date is required';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))
    errors.date = 'Date must be a valid date (YYYY-MM-DD)';
  else if (date > todayISO(now)) errors.date = 'Date cannot be in the future';

  if (!slot) errors.slot = 'Slot is required';
  else if (!SLOTS.includes(slot)) errors.slot = `Slot must be one of: ${SLOTS.join(', ')}`;

  if (value === undefined || value === null || value === '') {
    errors.value = 'Value is required';
  } else {
    value = Number(value);
    if (!Number.isInteger(value)) errors.value = 'Value must be a whole number';
    else if (value < 40 || value > 600) errors.value = 'Value must be between 40 and 600 mg/dl';
  }

  return { errors, value: { date, slot, value } };
}

function validateAuth(input = {}, { requireName = false } = {}) {
  const errors = {};
  if (requireName && !String(input.name || '').trim()) errors.name = 'Name is required';
  if (!input.email) errors.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.email = 'Email is not valid';
  if (!input.password) errors.password = 'Password is required';
  else if (String(input.password).length < 6) errors.password = 'Password must be at least 6 characters';
  return errors;
}

module.exports = { SLOTS, SLOT_LABELS, validateReading, validateAuth, todayISO };
