import assert from "node:assert/strict";
import { test } from "node:test";
import { gradeQuiz, isPastDue, isPdf, normalizeQuestion } from "./assessments";

test("grades only matching answers, and missing answers score nothing", () => {
  assert.equal(gradeQuiz([0, 2, 1], [0, 1, 1]), 2);
  assert.equal(gradeQuiz([0, 2], []), 0);
});

test("a deadline is optional and passes only after its time", () => {
  const due = new Date("2026-01-01T10:00:00Z");
  assert.equal(isPastDue(null), false);
  assert.equal(isPastDue(due, due), false);
  assert.equal(isPastDue(due, new Date("2026-01-01T10:00:01Z")), true);
});

test("drops blank choices and keeps the correct one", () => {
  assert.deepEqual(normalizeQuestion("2 + 2?", ["3", "", "4", " "], 2), {
    text: "2 + 2?", options: ["3", "4"], correctIndex: 1,
  });
  assert.equal(normalizeQuestion("2 + 2?", ["4"], 0), null);
  assert.equal(normalizeQuestion("2 + 2?", ["3", "4", ""], 2), null);
});

test("recognises a PDF by its first bytes", () => {
  assert.equal(isPdf(new TextEncoder().encode("%PDF-1.7")), true);
  assert.equal(isPdf(new TextEncoder().encode("<html>")), false);
});
