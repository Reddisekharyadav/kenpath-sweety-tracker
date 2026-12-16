# Sweety — Blood Glucose Tracker

Take-home assignment: a small full-stack app to record blood glucose readings
and see daily / month-to-date / previous-month reports.

**Stack:** Node.js + Express API, PostgreSQL, React (Vite) frontend.
Passwords are bcrypt-hashed; auth uses JWT. Users only ever see their own readings.

## Run it locally (step by step)

Prerequisites: Node.js 18+ and Docker (for PostgreSQL), or your own PostgreSQL.

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Configure environment
cp .env.example .env        # defaults match docker-compose; change JWT_SECRET

# 3. Install dependencies
npm --prefix server install
npm --prefix client install

# 4. Seed demo data (creates tables, demo user + sample readings)
npm run seed

# 5. Start the API (terminal 1) — http://localhost:4000
npm run dev:server

# 6. Start the frontend (terminal 2) — http://localhost:5173
npm run dev:client
```

Open http://localhost:5173 and log in with the demo account:

- **Email:** `demo@sweety.app`
- **Password:** `demo1234`

Or register a new account from the login screen.

Without Docker: create a PostgreSQL database, set `DATABASE_URL` in `.env`
(e.g. `postgres://user:password@localhost:5432/sweety`), then continue from step 3.
Tables are created automatically on server start / seed.

## Tests

```bash
npm test
```

Server tests (Node's built-in test runner) cover reading validation,
report aggregation (highest/lowest/average/count, empty state, month ranges),
and API behaviour against an in-memory PostgreSQL (pg-mem): auth required,
duplicate-slot rejection, clear validation errors, report summaries, and
per-user data isolation.

## Features

- Register / login (bcrypt + JWT); readings are scoped to the logged-in user.
- Readings CRUD: date + slot (Morning fasting, After breakfast, After lunch,
  After dinner) + value in mg/dl.
- Validation with clear errors: value required, whole number 40–600,
  one reading per slot per day, max 4 per day, no future dates.
- Reports for a selected date: daily (with each reading listed),
  month-to-date, and previous month — highest, lowest, average (1 decimal),
  count, with a friendly empty state.

## API

| Method | Route | Notes |
|---|---|---|
| POST | `/auth/register` | `{name, email, password}` → `{token, user}` |
| POST | `/auth/login` | `{email, password}` → `{token, user}` |
| GET | `/readings?date=YYYY-MM-DD` | readings for a day (default today) |
| POST | `/readings` | `{date, slot, value}` |
| PUT | `/readings/:id` | update own reading |
| DELETE | `/readings/:id` | delete own reading |
| GET | `/reports?date=YYYY-MM-DD` | daily + month-to-date + previous month |

All `/readings` and `/reports` routes need `Authorization: Bearer <token>`.

## Notes / assumptions

- The brief mentions "MERN + PostgreSQL"; the detailed spec asks for
  Express + PostgreSQL + React, so that is what is built (no MongoDB).
- Dates are plain calendar dates (no timezone conversion); "today" is the
  server's UTC date. Future dates are rejected.
- Average is rounded to 1 decimal place.
- Bonus included: `docker-compose.yml` for PostgreSQL.
- Possible improvements: charts, pagination on readings history, password
  reset, refresh tokens, CSV export. See IMPROVEMENTS.md.
