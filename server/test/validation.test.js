const test = require("node:test");
const assert = require("node:assert/strict");
const { validateReading, isValidDateString, TIME_SLOTS } = require("../src/utils/validation");

test("accepts a valid reading", () => {
  assert.deepEqual(validateReading({
    reading_date: "2026-12-10",
    time_slot: TIME_SLOTS[0],
    value: 105
  }), []);
});

test("rejects missing glucose value", () => {
  assert.equal(validateReading({
    reading_date: "2026-12-10",
    time_slot: TIME_SLOTS[0],
    value: ""
  })[0], "Please enter a glucose value.");
});

test("rejects values outside 40 to 600 and decimals", () => {
  assert.ok(validateReading({ reading_date: "2026-12-10", time_slot: TIME_SLOTS[0], value: 39 }).length);
  assert.ok(validateReading({ reading_date: "2026-12-10", time_slot: TIME_SLOTS[0], value: 601 }).length);
  assert.ok(validateReading({ reading_date: "2026-12-10", time_slot: TIME_SLOTS[0], value: 99.5 }).length);
});

test("rejects invalid calendar dates", () => {
  assert.equal(isValidDateString("2026-02-30"), false);
  assert.equal(isValidDateString("2026-12-10"), true);
});

test("rejects an unsupported time slot", () => {
  assert.ok(validateReading({
    reading_date: "2026-12-10",
    time_slot: "Midnight",
    value: 100
  }).length);
});
