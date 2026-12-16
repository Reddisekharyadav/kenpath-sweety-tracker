# Improvements & things to test yourself

## Test checklist (before making the repo public)
- [ ] `docker compose up -d`, `cp .env.example .env`, install, `npm run seed`
- [ ] Login with demo@sweety.app / demo1234 — seeded readings + reports show
- [ ] Register a fresh user — empty states show, no demo data leaks
- [ ] Add reading: try value 39, 601, 110.5, empty — clear errors each time
- [ ] Add same slot twice same day — duplicate error
- [ ] Try a future date — rejected
- [ ] Edit and delete a reading; reports update
- [ ] Change the date picker — daily / month-to-date / previous-month reports change
- [ ] `npm test` — all green
- [ ] Take screenshots (login, readings, reports) or a 2–3 min recording

## Improvements you could add / talk about in the interview
1. **Charts** — line chart of readings over the month (Recharts) on the reports.
2. **Pagination / history view** — list readings across a date range, paginated.
3. **Auth hardening** — refresh tokens, httpOnly cookie instead of localStorage,
   rate-limit login attempts, password reset by email.
4. **Timezone handling** — store user timezone; "today" in the user's local date
   instead of server UTC.
5. **CSV/PDF export** of monthly report to share with a doctor.
6. **Reminders** — notify when a slot reading is missing (needs a job queue).
7. **Doctor role** — read-only shared view (explicitly out of scope here).
8. **CI** — GitHub Actions running `npm test` on every push.

## Known limits (honest)
- JWT in localStorage (simple for a take-home; cookie + CSRF is the production answer).
- No email verification or password reset.
- Reports aggregate in SQL fetch + JS summary; fine at this scale.
