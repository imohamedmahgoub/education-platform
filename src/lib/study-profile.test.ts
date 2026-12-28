import assert from "node:assert/strict";
import test from "node:test";
import { nextStudyChange, parseStudyProfile } from "./study-profile";

const parse = (stage: string, grade: string, system = "GENERAL", track = "") =>
  parseStudyProfile({ stage, grade, system, track });

test("preparatory ignores system and track", () => {
  assert.deepEqual(parse("PREPARATORY", "2", "BACCALAUREATE", "ARTS"),
    { data: { stage: "PREPARATORY", grade: 2, system: "GENERAL", track: null } });
});

test("first secondary takes the common track only", () => {
  assert.deepEqual(parse("SECONDARY", "1", "BACCALAUREATE", "ALL"),
    { data: { stage: "SECONDARY", grade: 1, system: "BACCALAUREATE", track: null } });
  assert.deepEqual(parse("SECONDARY", "1", "GENERAL", "MATH"), { error: "track" });
});

test("tracks must match the system", () => {
  assert.ok("data" in parse("SECONDARY", "2", "BACCALAUREATE", "ARTS"));
  assert.deepEqual(parse("SECONDARY", "2", "GENERAL", "ARTS"), { error: "track" });
  assert.ok("data" in parse("SECONDARY", "3", "BACCALAUREATE", "ARTS"));
  assert.ok("data" in parse("SECONDARY", "3", "GENERAL", "MATH"));
  assert.deepEqual(parse("SECONDARY", "2", "GENERAL", "MATH"), { error: "track" });
});

test("rejects unknown stage or grade", () => {
  assert.deepEqual(parse("PRIMARY", "1"), { error: "stage" });
  assert.deepEqual(parse("SECONDARY", "4"), { error: "grade" });
});

test("allows one change every 30 days", () => {
  const changed = new Date("2026-12-01T10:00:00Z");
  assert.equal(nextStudyChange(null, changed), null);
  assert.equal(nextStudyChange(changed, new Date("2026-12-31T09:59:00Z"))?.toISOString(), "2026-12-31T10:00:00.000Z");
  assert.equal(nextStudyChange(changed, new Date("2026-12-31T10:00:00Z")), null);
});
