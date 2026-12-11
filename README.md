# Sweety – Blood Glucose Tracker

A full-stack glucose tracking application built with React, Node.js, Express and PostgreSQL.

## Features

- User registration and login with bcryptjs password hashing and JWT authentication.
- Authenticated users can only access their own readings.
- Create, view, edit and delete glucose readings.
- Four allowed slots per day: Morning (fasting), After breakfast, After lunch and After dinner.
- Validation for required values, whole numbers from 40–600 mg/dl, future dates, duplicate slots and a maximum of four readings per day.
- Daily, month-to-date and previous-month reports with highest, lowest, average (one decimal) and count.
- Friendly empty state when a report has no readings.
- Demo seed script and backend validation tests.

## Requirements

- Node.js 18 or later and npm.
- PostgreSQL 14 or later.
- A PostgreSQL database user with permission to create tables.

## 1. Database setup

Create a database named `sweety_db` in PostgreSQL:

```sql
CREATE DATABASE sweety_db;
```

Connect to `sweety_db`, then run the SQL in `server/database/schema.sql`. In `psql`:

```text
\c sweety_db
\i 'C:/path/to/Sweety/server/database/schema.sql'
```

Alternatively, open `schema.sql` in pgAdmin's Query Tool while connected to `sweety_db` and execute it.

## 2. Backend setup

Open a terminal in `server`:

```bash
npm install
```

Copy `.env.example` to `.env` and update `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET`. Use a long random JWT secret (at least 32 characters). Do not commit `.env`.

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health` for the database health response.

## 3. Frontend setup

Open a second terminal in `client`:

```bash
npm install
```

Optionally copy `.env.example` to `.env` and set `VITE_API_URL=http://localhost:5000/api`.

```bash
npm run dev
```

Open the Vite URL printed in the terminal, usually `http://localhost:5173`.

## 4. Demo account

With the backend `.env` configured and the database schema created, run:

```bash
cd server
npm run seed
```

The seed script can also be run with:

```bash
node scripts/seed.js
```

Demo credentials:

- Email: `demo@sweety.app`
- Password: `SweetyDemo123!`

Change or remove this demo account before using the application with real personal data. The sample readings are illustrative only.

## 5. Tests

From the `server` directory:

```bash
npm test
```

The automated Node.js test suite covers valid reading input, missing values, range/whole-number validation, invalid calendar dates and unsupported slots. API/database end-to-end tests should also be performed against a local PostgreSQL instance before submission.

## API overview

All reading routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/health` | API/database health |
| GET | `/api/readings` | List current user's readings |
| POST | `/api/readings` | Create a reading |
| PUT | `/api/readings/:id` | Update own reading |
| DELETE | `/api/readings/:id` | Delete own reading |
| GET | `/api/readings/reports/summary?date=YYYY-MM-DD` | Daily, month-to-date and previous-month summaries |

## Validation and security notes

- Passwords are hashed using bcryptjs; plaintext passwords are never stored.
- JWT authentication protects reading endpoints.
- Every reading query is scoped to the authenticated user's ID.
- PostgreSQL constraints enforce valid slots, glucose range and one reading per user/date/slot.
- The API validates future dates and the four-per-day limit.
- SQL statements use parameterized queries.
- The frontend stores the JWT in local storage for this demo. For a production application, consider secure, HttpOnly cookies, CSRF protections, rate limiting, HTTPS, stricter deployment CORS settings and security monitoring.
- This app is a record-keeping tool and does not provide medical advice.

## Assumptions and future improvements

- A day is interpreted using the server's local calendar date. In a deployed multi-time-zone application, each user should have an explicit time zone.
- The previous-month report always means the entire calendar month before the selected date's month.
- The daily limit is four readings, with one reading allowed in each defined slot.
- With more time, I would add pagination, charts, stronger integration tests, accessibility refinements, password reset, rate limiting, deployment automation and secure cookie-based sessions.
