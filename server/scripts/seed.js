require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("../src/config/db");

async function seed() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const email = "demo@sweety.app";
    const passwordHash = await bcrypt.hash("SweetyDemo123!", 12);
    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash
       RETURNING id`,
      ["Sweety Demo", email, passwordHash]
    );
    const userId = userResult.rows[0].id;
    await client.query("DELETE FROM readings WHERE user_id = $1", [userId]);

    const sample = [
      ["2026-12-10", "Morning (fasting)", 105],
      ["2026-12-10", "After breakfast", 142],
      ["2026-12-10", "After lunch", 156],
      ["2026-12-10", "After dinner", 132],
      ["2026-12-09", "Morning (fasting)", 99],
      ["2026-12-09", "After lunch", 148],
      ["2026-11-18", "Morning (fasting)", 110],
      ["2026-11-18", "After dinner", 139]
    ];
    for (const [date, slot, value] of sample) {
      await client.query(
        `INSERT INTO readings (user_id, reading_date, time_slot, value)
         VALUES ($1, $2, $3, $4)`,
        [userId, date, slot, value]
      );
    }
    await client.query("COMMIT");
    console.log("Demo account ready:");
    console.log("Email: demo@sweety.app");
    console.log("Password: SweetyDemo123!");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
