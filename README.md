# Sweety – Blood Glucose Tracker

A full-stack web application that helps users record and monitor their daily blood glucose readings. Users can add up to four readings per day, manage their records, and view daily and monthly reports.

## Features

### Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Each user can access only their own readings.

### Blood Glucose Tracking
- Add, view, edit, and delete glucose readings.
- Record up to four readings per day.
- Supported time slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- Validate glucose values between 40 and 600 mg/dL.
- Accept whole-number readings only.
- Prevent duplicate readings for the same date and time slot.
- Prevent future-dated readings.

### Reports and Dashboard
- View daily glucose summaries.
- View monthly reports.
- View previous month's report.
- Display highest, lowest, and average glucose readings.
- Display the total number of readings.
- Handle empty report states.

## Technology Stack

| Layer | Technologies |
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
│   ├── package.json
│   └── ...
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

Install the following before running the application:

- Node.js 18 or later
- npm
- PostgreSQL 14 or later
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Priya-1234-lab/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Set up the PostgreSQL database

Open PostgreSQL or pgAdmin and create a database:

```sql
CREATE DATABASE sweety_db;
```

Run the database schema file to create the required tables and constraints.

From the project root, run:

```bash
psql -U postgres -d sweety_db -f server/database/schema.sql
```

If `psql` is not available in your system PATH, run the command using the full path to your PostgreSQL `psql.exe`.

### 3. Configure the backend

Open a terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder by copying `.env
