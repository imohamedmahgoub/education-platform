import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  getEffectiveStudentTrack,
  getEligibleCurriculumItems,
  getEligibleSubjectSlugs,
  type StudentAcademicProfile,
} from "./student-curriculum";
import type { CurriculumItem } from "./curriculum";
import { getLiveSessionEndAt, isLiveSessionAvailable, isLiveSessionInProgress } from "./live-sessions";

function makeProfile(
  overrides: Partial<StudentAcademicProfile> = {},
): StudentAcademicProfile {
  return {
    stage: "SECONDARY",
    grade: 2,
    system: "GENERAL",
    track: null,
    ...overrides,
  };
}

function makeCurriculumItem(
  overrides: Partial<CurriculumItem> = {},
): CurriculumItem {
  return {
    slug: "mathematics",
    ar: "الرياضيات",
    en: "Mathematics",
    icon: "calculator",
    category: "main",
    stage: "secondary",
    grade: "2",
    system: "general",
    track: "science",
    position: 1,
    ...overrides,
  };
}

describe("getEffectiveStudentTrack", () => {
  it("prefers the student's explicitly selected track", () => {
    assert.equal(
      getEffectiveStudentTrack(
        makeProfile({ track: "LITERARY", system: "BACCALAUREATE" }),
      ),
      "LITERARY",
    );
  });

  it("defaults second- and third-year baccalaureate students to medicine", () => {
    assert.equal(
      getEffectiveStudentTrack(makeProfile({ system: "BACCALAUREATE" })),
      "MEDICINE",
    );
    assert.equal(
      getEffectiveStudentTrack(
        makeProfile({ grade: 3, system: "BACCALAUREATE" }),
      ),
      "MEDICINE",
    );
  });

  it("defaults second- and third-year general students to science", () => {
    assert.equal(getEffectiveStudentTrack(makeProfile()), "SCIENCE");
    assert.equal(
      getEffectiveStudentTrack(makeProfile({ grade: 3 })),
      "SCIENCE",
    );
  });

  it("does not infer a track for first-year or preparatory students", () => {
    assert.equal(getEffectiveStudentTrack(makeProfile({ grade: 1 })), null);
    assert.equal(
      getEffectiveStudentTrack(makeProfile({ stage: "PREPARATORY" })),
      null,
    );
  });
});

describe("getEligibleCurriculumItems", () => {
  it("matches stage, grade, system, and track while supporting all-track entries", () => {
    const profile = makeProfile();
    const curriculum = [
      makeCurriculumItem({ slug: "exact-match" }),
      makeCurriculumItem({
        slug: "wildcard-match",
        track: "all",
      }),
      makeCurriculumItem({ slug: "wrong-stage", stage: "preparatory" }),
      makeCurriculumItem({ slug: "wrong-grade", grade: "3" }),
      makeCurriculumItem({
        slug: "wrong-system",
        system: "baccalaureate",
      }),
      makeCurriculumItem({ slug: "wrong-track", track: "literary" }),
      makeCurriculumItem({ slug: "pass-subject", category: "pass" }),
      makeCurriculumItem({ slug: "activity-subject", category: "activity" }),
    ];

    assert.deepEqual(
      getEligibleCurriculumItems(profile, curriculum).map((item) => item.slug),
      ["exact-match", "wildcard-match"],
    );
  });

  it("only includes all-track entries when the student has no effective track", () => {
    const profile = makeProfile({ grade: 1 });
    const curriculum = [
      makeCurriculumItem({ slug: "science-only", grade: "1" }),
      makeCurriculumItem({
        slug: "all-tracks",
        grade: "1",
        track: "all",
      }),
    ];

    assert.deepEqual(
      getEligibleCurriculumItems(profile, curriculum).map((item) => item.slug),
      ["all-tracks"],
    );
  });
});

describe("separate secondary systems", () => {
  const curriculum = [
    makeCurriculumItem({ slug: "general-only", track: "all" }),
    makeCurriculumItem({ slug: "bac-only", system: "baccalaureate", track: "all" }),
    makeCurriculumItem({ slug: "untagged", system: "all", track: "all" }),
  ];

  it("never mixes general and baccalaureate from the second year", () => {
    assert.deepEqual(getEligibleSubjectSlugs(makeProfile(), curriculum), ["general-only"]);
    assert.deepEqual(getEligibleSubjectSlugs(makeProfile({ system: "BACCALAUREATE" }), curriculum), ["bac-only"]);
  });

  it("still shares subjects in the first year", () => {
    const first = [makeCurriculumItem({ slug: "shared", grade: "1", system: "all", track: "all" })];
    assert.deepEqual(getEligibleSubjectSlugs(makeProfile({ grade: 1, system: "BACCALAUREATE" }), first), ["shared"]);
  });
});

describe("getEligibleSubjectSlugs", () => {
  it("returns eligible subject slugs in curriculum order", () => {
    const curriculum = [
      makeCurriculumItem({ slug: "mathematics", position: 1 }),
      makeCurriculumItem({
        slug: "physics",
        position: 2,
        track: "all",
      }),
      makeCurriculumItem({
        slug: "history",
        position: 3,
        track: "literary",
      }),
    ];

    assert.deepEqual(getEligibleSubjectSlugs(makeProfile(), curriculum), [
      "mathematics",
      "physics",
    ]);
  });
});


describe("live session availability", () => {
  const now = new Date("2026-12-26T12:00:00.000Z");
  it("keeps upcoming and currently running sessions available", () => {
    assert.equal(isLiveSessionAvailable({ startsAt: "2026-12-26T12:30:00.000Z", durationMinutes: 60, status: "SCHEDULED" }, now), true);
    assert.equal(isLiveSessionAvailable({ startsAt: "2026-12-26T11:30:00.000Z", durationMinutes: 60, status: "LIVE" }, now), true);
    assert.equal(isLiveSessionInProgress({ startsAt: "2026-12-26T11:30:00.000Z", durationMinutes: 60, status: "LIVE" }, now), true);
  });
  it("expires a session as soon as its scheduled duration ends", () => {
    const session = { startsAt: "2026-12-26T10:00:00.000Z", durationMinutes: 60, status: "LIVE" as const };
    assert.equal(getLiveSessionEndAt(session), new Date("2026-12-26T11:00:00.000Z").getTime());
    assert.equal(isLiveSessionAvailable(session, now), false);
  });
  it("never makes ended or cancelled sessions accessible", () => {
    assert.equal(isLiveSessionAvailable({ startsAt: "2026-12-26T11:30:00.000Z", durationMinutes: 60, status: "ENDED" }, now), false);
    assert.equal(isLiveSessionAvailable({ startsAt: "2026-12-26T11:30:00.000Z", durationMinutes: 60, status: "CANCELLED" }, now), false);
  });
});
