# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application built using React, Node.js, Express and PostgreSQL. It allows users to securely record their daily glucose readings, manage entries and view daily and monthly reports.

## Features

- User registration and login with bcryptjs password hashing and JWT authentication.
- Authenticated users can only access their own readings.
- Create, view, edit and delete glucose readings.
- Four allowed slots per day:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Validation for required values, whole numbers from 40–600 mg/dl, future dates, duplicate slots and a maximum of four readings per day.
- Daily, month-to-date and previous-month reports.
- Reports include highest, lowest, average (one decimal) and reading count.
- Friendly empty state when a report has no readings.
- Demo seed script with sample readings.
- Backend automated validation tests.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- JWT authentication
- bcryptjs

**Database**
- PostgreSQL

**Testing**
- Node.js built-in test runner

## Project Structure

```text
Sweety/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── database/
│   │   └── schema.sql
│   ├── scripts/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   ├── test/
│   │   └── validation.test.js
│   ├── .env.example
│   └── package.json
│
├── screenshots/
├── .gitignore
└── README.md
```

## Requirements

- Node.js 18 or later
- npm
- PostgreSQL 14 or later
- A PostgreSQL database user with permission to create tables

## 1. Database Setup

Create a PostgreSQL database named `sweety_db`.

```sql
CREATE DATABASE sweety_db;
```

Connect to the database and execute the SQL script located at:

```text
server/database/schema.sql
```

Using the PostgreSQL command line:

```text
\c sweety_db
\i 'C:/path/to/Sweety/server/database/schema.sql'
```

Alternatively, open `schema.sql` in pgAdmin's Query Tool while connected to `sweety_db` and execute it.

## 2. Backend Setup

Open a terminal in the `server` directory.

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` and configure the database credentials and JWT secret.

Example environment configuration:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

DB_USER=postgres
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_postgresql_password
DB_PORT=5432

JWT_SECRET=your_long_random_secret_at_least_32_characters
```

Start the backend server:

```bash
npm run dev
```

The API runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

## 3. Frontend Setup

Open a second terminal in the `client` directory.

Install dependencies:

```bash
npm install
```

Optionally copy `.env.example` to `.env` and configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the Vite URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## 4. Demo Account and Seed Script

The application includes a seed script that creates a demo user and sample glucose readings.

Ensure that the PostgreSQL database is configured and the backend `.env` file is available.

From the project directory:

```bash
cd server
npm run seed
```

Alternatively:

```bash
node scripts/seed.js
```

**Demo credentials:**

- Email: `demo@sweety.app`
- Password: `SweetyDemo123!`

The sample readings are illustrative only. Change or remove the demo account before using the application with real personal data.

## 5. Running Tests

From the `server` directory, execute:

```bash
npm test
```

The automated Node.js test suite covers:

- Valid glucose reading input.
- Missing glucose values.
- Values outside the 40–600 mg/dl range.
- Decimal values.
- Invalid calendar dates.
- Unsupported time slots.

## 6. API Endpoints

All reading endpoints require authentication using:

```text
Authorization: Bearer <token>
```

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/health` | API and database health |
| GET | `/api/readings` | List current user's readings |
| POST | `/api/readings` | Create a glucose reading |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |
| GET | `/api/readings/reports/summary?date=YYYY-MM-DD` | Retrieve daily and monthly summaries |

## 7. Validation and Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects reading endpoints.
- Every reading query is scoped to the authenticated user's ID.
- PostgreSQL constraints enforce valid time slots, glucose range and one reading per user/date/slot.
- The API validates future dates and the maximum of four readings per day.
- SQL statements use parameterized queries.
- The frontend stores the JWT in local storage for this demo.

For production use, additional security improvements could include secure HttpOnly cookies, CSRF protections, rate limiting, HTTPS, stricter CORS settings and security monitoring.

This application is a glucose record-keeping tool and does not provide medical advice.

## 8. Screenshots

### Login Page

![Login Page](screenshots/login.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Daily Report

![Daily Report](screenshots/daily-report.png)

### Minimum Value Validation

![Minimum Value Validation](screenshots/minimum-value-validation.png)

### Maximum Value Validation

![Maximum Value Validation](screenshots/maximum-value-validation.png)

### Duplicate Reading Validation

![Duplicate Reading Validation](screenshots/duplicate-reading-validation.png)

## 9. Assumptions and Future Improvements

### Assumptions

- A day is interpreted using the server's local calendar date.
- The previous-month report represents the entire calendar month before the selected date's month.
- A maximum of four readings is allowed per day, with one reading per defined time slot.
- Glucose values are stored in mg/dl.

### Future Improvements

With more development time, I would like to add:

- Pagination for reading history.
- Interactive charts and data visualization.
- More comprehensive API and database integration tests.
- Password reset functionality.
- Accessibility improvements.
- Rate limiting and enhanced security.
- Deployment automation.
- Secure cookie-based authentication sessions.

---

**GitHub Repository:**  
https://github.com/Priya-1234-lab/sweety-glucose-tracker
