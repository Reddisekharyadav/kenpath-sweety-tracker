require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const { getPool, initDb } = require('./db');

async function seed(db = getPool()) {
  await initDb(db);
  const hash = await bcrypt.hash('demo1234', 10);
  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash) VALUES ('Demo User','demo@sweety.app',$1)
     ON CONFLICT (email) DO UPDATE SET name=EXCLUDED.name RETURNING id`, [hash]);
  const userId = rows[0].id;
  const today = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  const samples = [];
  for (let i = 0; i < 10; i++) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    samples.push([iso(d), 'morning_fasting', 95 + (i % 5) * 4]);
    samples.push([iso(d), 'after_lunch', 135 + (i % 4) * 6]);
  }
  const prev = new Date(today.getFullYear(), today.getMonth() - 1, 15);
  samples.push([iso(prev), 'morning_fasting', 102], [iso(prev), 'after_dinner', 148]);
  for (const [date, slot, value] of samples) {
    await db.query(
      `INSERT INTO readings (user_id, date, slot, value) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, date, slot) DO UPDATE SET value=EXCLUDED.value`,
      [userId, date, slot, value]);
  }
  console.log('Seeded demo user demo@sweety.app / demo1234 with', samples.length, 'readings');
}
if (require.main === module) seed().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
module.exports = { seed };
