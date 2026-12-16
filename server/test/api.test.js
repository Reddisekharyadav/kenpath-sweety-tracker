const { test, before } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { newDb } = require('pg-mem');
const { setPool, initDb } = require('../src/db');
const { createApp } = require('../src/app');

let app, token;
const today = new Date().toISOString().slice(0, 10);

before(async () => {
  const mem = newDb();
  const { Pool } = mem.adapters.createPg();
  setPool(new Pool());
  await initDb();
  app = createApp();
  const res = await request(app).post('/auth/register')
    .send({ name: 'Test', email: 'test@sweety.app', password: 'secret1' });
  assert.equal(res.status, 201);
  token = res.body.token;
});

test('unauthenticated readings rejected', async () => {
  assert.equal((await request(app).get('/readings')).status, 401);
});
test('create reading, duplicate slot rejected, validation errors clear', async () => {
  const ok = await request(app).post('/readings').set('Authorization', `Bearer ${token}`)
    .send({ date: today, slot: 'morning_fasting', value: 110 });
  assert.equal(ok.status, 201);
  const dup = await request(app).post('/readings').set('Authorization', `Bearer ${token}`)
    .send({ date: today, slot: 'morning_fasting', value: 120 });
  assert.equal(dup.status, 409);
  const bad = await request(app).post('/readings').set('Authorization', `Bearer ${token}`)
    .send({ date: today, slot: 'after_lunch', value: 900 });
  assert.equal(bad.status, 400);
  assert.match(bad.body.errors.value, /40 and 600/);
});
test('reports summarise daily readings', async () => {
  await request(app).post('/readings').set('Authorization', `Bearer ${token}`)
    .send({ date: today, slot: 'after_lunch', value: 150 });
  const res = await request(app).get(`/reports?date=${today}`).set('Authorization', `Bearer ${token}`);
  assert.equal(res.status, 200);
  assert.deepEqual(
    { count: res.body.daily.count, highest: res.body.daily.highest, lowest: res.body.daily.lowest, average: res.body.daily.average },
    { count: 2, highest: 150, lowest: 110, average: 130 });
  assert.equal(res.body.monthly.count, 0); // empty previous month state
});
test('users only see their own readings', async () => {
  const other = await request(app).post('/auth/register')
    .send({ name: 'Other', email: 'other@sweety.app', password: 'secret1' });
  const res = await request(app).get(`/readings?date=${today}`)
    .set('Authorization', `Bearer ${other.body.token}`);
  assert.equal(res.body.readings.length, 0);
});
