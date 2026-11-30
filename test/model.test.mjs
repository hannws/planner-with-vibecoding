import assert from "node:assert/strict";
import { test } from "node:test";
import { ago, longestStreak, rate, streak } from "../src/model.ts";

const habit = (...days) => ({ id: "test", name: "산책", note: "", days });

test("the current streak includes yesterday until today's check, and resets after a missed day", () => {
  const today = "2026-01-01";
  assert.equal(streak(habit("2025-12-30", "2025-12-31"), today), 2);
  assert.equal(streak(habit(today, "2025-12-30", "2025-12-31"), today), 3);
  assert.equal(streak(habit("2025-12-30", "2026-01-02"), today), 0);
  assert.equal(streak(habit(), today), 0);
});

test("the longest streak only joins adjacent calendar days in the requested range", () => {
  const today = "2024-03-10";
  const record = habit("2024-03-01", "2024-02-28", "2024-02-29", "2024-03-09", today, "2024-03-11", "2024-03-12");
  assert.equal(longestStreak(record, today), 3);
  assert.equal(longestStreak(record, today, "2024-03-01"), 2);
  assert.equal(ago(10, today), "2024-02-29");
  assert.equal(rate(record, 10, today), 30);
});
