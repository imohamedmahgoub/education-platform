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
  return (
    profile.track ??
    (profile.stage === "SECONDARY" && profile.grade >= 2
      ? profile.system === "BACCALAUREATE"
        ? "MEDICINE"
        : "SCIENCE"
      : null)
  );
}

export function getEligibleCurriculumItems(
  profile: StudentAcademicProfile,
  curriculum: CurriculumItem[],
): CurriculumItem[] {
  const effectiveTrack = getEffectiveStudentTrack(profile)?.toLowerCase() ?? null;
  const stage = profile.stage.toLowerCase();
  const system = profile.system.toLowerCase();

  return curriculum.filter((item) => {
    const matchesStage = item.stage === stage;
    const matchesGrade = item.grade === String(profile.grade);
    const matchesSystem = item.system === "all" || item.system === system;
    const matchesTrack =
      item.track === "all" ||
      (effectiveTrack !== null && item.track === effectiveTrack);

    const matchesCategory = item.category === "main";

    return matchesCategory && matchesStage && matchesGrade && matchesSystem && matchesTrack;
  });
}

export function getEligibleSubjectSlugs(
  profile: StudentAcademicProfile,
  curriculum: CurriculumItem[],
): string[] {
  return getEligibleCurriculumItems(profile, curriculum).map((item) => item.slug);
}
