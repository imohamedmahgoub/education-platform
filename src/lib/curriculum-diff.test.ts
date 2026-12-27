import assert from "node:assert/strict";
import test from "node:test";
import { diffCurriculum } from "./curriculum-diff";

const e = (slug: string, system = "GENERAL", grade = 2) =>
  ({ slug, stage: "SECONDARY", grade, system, track: "ALL" });

test("reports missing, untagged and extra rows of years two and three", () => {
  const result = diffCurriculum(
    [e("math"), e("arabic"), e("shared", "ALL", 1)],
    [e("math"), e("physics", "ALL"), e("custom"), e("other", "ALL", 1)],
  );
  assert.deepEqual(result, {
    missing: [e("arabic")],
    untagged: [e("physics", "ALL")],
    extra: [e("custom")],
  });
});
