import type { CurriculumItem } from "@/lib/curriculum";

export type StudentAcademicProfile = {
  stage: string;
  grade: number;
  system: string;
  track: string | null;
};

export function getEffectiveStudentTrack(
  profile: StudentAcademicProfile,
): string | null {
  // Older accounts may say "mathematics" in the second year, where there is one science branch
  if (profile.stage === "SECONDARY" && profile.grade === 2 && profile.system === "GENERAL" && profile.track === "MATH") {
    return "SCIENCE";
  }
  return (
    profile.track ??
    (profile.stage === "SECONDARY" && profile.grade >= 2
      ? profile.system === "BACCALAUREATE"
        ? "MEDICINE"
        : "SCIENCE"
      : null)
  );
}

// From the second secondary year the general and baccalaureate systems are separate,
// so an entry marked "all systems" there is ignored.
export function matchesSystem(item: Pick<CurriculumItem, "stage" | "grade" | "system">, system: string) {
  const separate = item.stage === "secondary" && item.grade !== "1";
  return item.system === system || (!separate && item.system === "all");
}

export function getEligibleCurriculumItems(
  profile: StudentAcademicProfile,
  curriculum: CurriculumItem[],
): CurriculumItem[] {
  const effectiveTrack = getEffectiveStudentTrack(profile)?.toLowerCase() ?? null;
  const stage = profile.stage.toLowerCase();
  const system = profile.system.toLowerCase();

  const eligibleItems = curriculum.filter(
    (item) =>
      item.category === "main" &&
      item.stage === stage &&
      item.grade === String(profile.grade) &&
      matchesSystem(item, system) &&
      (item.track === "all" || (effectiveTrack !== null && item.track === effectiveTrack)),
  );

  return Array.from(new Map(eligibleItems.map((item) => [item.slug, item])).values());
}

export function getEligibleSubjectSlugs(
  profile: StudentAcademicProfile,
  curriculum: CurriculumItem[],
): string[] {
  return getEligibleCurriculumItems(profile, curriculum).map((item) => item.slug);
}
