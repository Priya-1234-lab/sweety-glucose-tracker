# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application built using React, Node.js, Express.js, and PostgreSQL. It allows users to record their daily glucose readings, manage their records, and view daily and monthly reports.

## Features

### User Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Users can access only their own records.

### Blood Glucose Management
- Add, view, update, and delete glucose readings.
- Record up to four readings per day.
- Four supported time slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Glucose value validation between 40 and 600 mg/dL.
- Whole-number validation.
- Duplicate time-slot prevention.
- Future-date validation.

### Dashboard and Reports
- View daily glucose readings.
- View daily reports.
- View monthly reports.
- View previous month's report.
- Display average, highest, and lowest glucose readings.
- Display total reading count.
- Handle empty report states.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcryptjs |
| Testing | Node.js test runner |

## Project Structure

```text
Sweety/
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── index.js
│   ├── database/
│   │   └── schema.sql
│   ├── scripts/
│   │   └── seed.js
│   ├── test/
│   │   └── validation.test.js
│   ├── .env.example
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Prerequisites

Make sure the following are installed:

- Node.js 18 or later
- npm
- PostgreSQL 14 or later
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Priya-1234-lab/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Create the PostgreSQL Database

Open PostgreSQL or pgAdmin and create the database:

```sql
CREATE DATABASE sweety_db;
```

Run the database schema to create the required tables and constraints.

From the project root:

```bash
psql -U postgres -d sweety_db -f server/database/schema.sql
```

If `psql` is not available in your system PATH, use the full path to your PostgreSQL `psql.exe`.

### 3. Backend Setup

Open a terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

DB_USER=postgres
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_postgresql_password
DB_PORT=5432

JWT_SECRET=your_secure_jwt_secret
```

Replace the database password and JWT secret with your own values.

Start the backend:

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

Health check endpoint:

```text
http://localhost:5000/api/health
```

### 4. Frontend Setup

Open another terminal from the project root:

```bash
cd client
npm install
```

If your frontend uses an API URL environment variable, create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## Demo Account

A seed script is provided to create a demo user and sample glucose readings.

From the `server` folder, run:

```bash
npm run seed
```

Alternatively:

```bash
node scripts/seed.js
```

Demo login credentials:

| Field | Value |
|---|---|
| Email | demo@sweety.app |
| Password | SweetyDemo123! |

## Running Tests

From the `server` folder:

```bash
npm test
```

The validation tests cover:

- Accepting valid glucose readings.
- Rejecting missing glucose values.
- Rejecting values outside the allowed range.
- Rejecting decimal values.
- Rejecting invalid calendar dates.
- Rejecting unsupported time slots.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/readings` | Retrieve readings |
| POST | `/api/readings` | Add a reading |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

Protected endpoints require a valid JWT token.

## Validation Rules

- Glucose values must be whole numbers between 40 and 600 mg/dL.
- A maximum of four readings is allowed per user per day.
- Only one reading is allowed for each time slot on a particular date.
- Future dates are not allowed.
- Required fields must be provided.
- Users cannot access another user's readings.

## Security

The application includes:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected backend routes.
- User-specific reading queries.
- Parameterized SQL queries.
- Database constraints for valid values and duplicate time slots.
- Backend validation for reading data.

For production use, further improvements could include HttpOnly cookie-based authentication, CSRF protection where applicable, rate limiting, HTTPS, and stricter CORS configuration.

## Screenshots

### 1. Login Page

![Login Page](screenshots/login.png)

### 2. Dashboard

![Dashboard](screenshots/dashboard.png)

### 3. Daily Report

![Daily Report](screenshots/daily-report.png)

### 4. Minimum Value Validation

![Minimum Value Validation](screenshots/Minimum%20value%20validation.png)

### 5. Maximum Value Validation

![Maximum Value Validation](screenshots/Maximum%20value%20validation.png)

### 6. Duplicate Time-Slot Rejection

![Duplicate Time-Slot Rejection](screenshots/Duplicate%20time-slot%20rejection.png)

## Assumptions

- Glucose readings are recorded in mg/dL.
- Users can record one reading for each supported time slot per day.
- The application uses the server's local calendar date for date-related validation and reporting.
- The previous-month report represents the complete previous calendar month.
- Each user's readings are kept separate from other users' records.

## Future Improvements

With additional development time, the application could be improved by adding:

- Interactive glucose trend charts.
- PDF and CSV report exports.
- Pagination and advanced filtering.
- Email-based password reset.
- More comprehensive integration and end-to-end tests.
- Improved accessibility and mobile responsiveness.
- Secure cookie-based authentication.
- Automated deployment and CI/CD pipelines.

## Author

**Priya M Naik**

GitHub: [Priya-1234-lab](https://github.com/Priya-1234-lab)

Project Repository: [Sweety – Blood Glucose Tracker](https://github.com/Priya-1234-lab/sweety-glucose-tracker)
