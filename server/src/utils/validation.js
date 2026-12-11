const TIME_SLOTS = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner"
];

function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function todayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function validateReading(input) {
  const errors = [];
  const { reading_date, time_slot, value } = input || {};

  if (!isValidDateString(reading_date)) {
    errors.push("Please select a valid date.");
  } else if (reading_date > todayLocalDate()) {
    errors.push("Date cannot be in the future.");
  }

  if (!TIME_SLOTS.includes(time_slot)) {
    errors.push("Please select a valid time slot.");
  }

  if (value === undefined || value === null || value === "") {
    errors.push("Please enter a glucose value.");
  } else if (!Number.isInteger(Number(value)) || Number(value) < 40 || Number(value) > 600) {
    errors.push("Value must be between 40 and 600 mg/dl.");
  }

  return errors;
}

module.exports = { TIME_SLOTS, isValidDateString, todayLocalDate, validateReading };
