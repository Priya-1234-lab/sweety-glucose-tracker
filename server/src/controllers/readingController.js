const pool = require("../config/db");
const { validateReading, isValidDateString, todayLocalDate } = require("../utils/validation");

async function listReadings(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, reading_date::text AS reading_date, time_slot, value
      FROM readings
      WHERE user_id = $1
      ORDER BY reading_date DESC, CASE time_slot
         WHEN 'Morning (fasting)' THEN 1
         WHEN 'After breakfast' THEN 2
         WHEN 'After lunch' THEN 3
         WHEN 'After dinner' THEN 4 END`,
      [req.user.id]
    );
    return res.json({ readings: result.rows });
  } catch (error) { return next(error); }
}

async function createReading(req, res, next) {
  try {
    const errors = validateReading(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    const { reading_date, time_slot, value } = req.body;
    const count = await pool.query(
      "SELECT COUNT(*)::int AS count FROM readings WHERE user_id = $1 AND reading_date = $2",
      [req.user.id, reading_date]
    );
    if (count.rows[0].count >= 4) {
      return res.status(400).json({ message: "You can add only 4 readings per day." });
    }

    try {
      const result = await pool.query(
        `INSERT INTO readings (user_id, reading_date, time_slot, value)
         VALUES ($1, $2, $3, $4)
         RETURNING id, reading_date, time_slot, value`,
        [req.user.id, reading_date, time_slot, Number(value)]
      );
      return res.status(201).json({ message: "Reading added successfully.", reading: result.rows[0] });
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ message: `You already have a ${time_slot} reading for this date.` });
      }
      throw error;
    }
  } catch (error) { return next(error); }
}

async function updateReading(req, res, next) {
  try {
    const errors = validateReading(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    const { reading_date, time_slot, value } = req.body;
    const current = await pool.query(
      "SELECT id FROM readings WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );
    if (!current.rowCount) return res.status(404).json({ message: "Reading not found." });

    const duplicate = await pool.query(
      `SELECT id FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND time_slot = $3 AND id <> $4`,
      [req.user.id, reading_date, time_slot, req.params.id]
    );
    if (duplicate.rowCount) {
      return res.status(409).json({ message: `You already have a ${time_slot} reading for this date.` });
    }

    const count = await pool.query(
      "SELECT COUNT(*)::int AS count FROM readings WHERE user_id = $1 AND reading_date = $2 AND id <> $3",
      [req.user.id, reading_date, req.params.id]
    );
    if (count.rows[0].count >= 4) {
      return res.status(400).json({ message: "You can add only 4 readings per day." });
    }

    const result = await pool.query(
      `UPDATE readings SET reading_date = $1, time_slot = $2, value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id, reading_date, time_slot, value`,
      [reading_date, time_slot, Number(value), req.params.id, req.user.id]
    );
    return res.json({ message: "Reading updated successfully.", reading: result.rows[0] });
  } catch (error) { return next(error); }
}

async function deleteReading(req, res, next) {
  try {
    const result = await pool.query(
      "DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id]
    );
    if (!result.rowCount) return res.status(404).json({ message: "Reading not found." });
    return res.json({ message: "Reading deleted successfully." });
  } catch (error) { return next(error); }
}

function rangeStats(rows) {
  const values = rows.map((row) => Number(row.value));
  if (!values.length) return { highest: null, lowest: null, average: null, count: 0 };
  const sum = values.reduce((total, value) => total + value, 0);
  return {
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Number((sum / values.length).toFixed(1)),
    count: values.length
  };
}

async function reports(req, res, next) {
  try {
    const selectedDate = req.query.date || todayLocalDate();
    if (!isValidDateString(selectedDate) || selectedDate > todayLocalDate()) {
      return res.status(400).json({ message: "Please provide a valid date that is not in the future." });
    }

    const [year, month, day] = selectedDate.split("-").map(Number);
    const firstOfMonth = `${year}-${String(month).padStart(2, "0")}-01`;
    const lastDayPreviousMonth = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();
    const previousMonth = month === 1 ? year - 1 : year;
    const previousMonthNumber = month === 1 ? 12 : month - 1;
    const previousStart = `${previousMonth}-${String(previousMonthNumber).padStart(2, "0")}-01`;
    const previousEnd = `${previousMonth}-${String(previousMonthNumber).padStart(2, "0")}-${String(lastDayPreviousMonth).padStart(2, "0")}`;

    const dailyResult = await pool.query(
      `SELECT id, reading_date::text AS reading_date, time_slot, value FROM readings
       WHERE user_id = $1 AND reading_date = $2
       ORDER BY CASE time_slot WHEN 'Morning (fasting)' THEN 1 WHEN 'After breakfast' THEN 2
       WHEN 'After lunch' THEN 3 WHEN 'After dinner' THEN 4 END`,
      [req.user.id, selectedDate]
    );
    const mtdResult = await pool.query(
      "SELECT value FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3",
      [req.user.id, firstOfMonth, selectedDate]
    );
    const monthlyResult = await pool.query(
      "SELECT value FROM readings WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3",
      [req.user.id, previousStart, previousEnd]
    );

    return res.json({
      selectedDate,
      daily: { ...rangeStats(dailyResult.rows), readings: dailyResult.rows },
      monthToDate: { ...rangeStats(mtdResult.rows), startDate: firstOfMonth, endDate: selectedDate },
      previousMonth: { ...rangeStats(monthlyResult.rows), startDate: previousStart, endDate: previousEnd }
    });
  } catch (error) { return next(error); }
}

module.exports = { listReadings, createReading, updateReading, deleteReading, reports };
