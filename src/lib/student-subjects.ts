import { getCurriculum } from "@/lib/curriculum";

type Profile = { stage: string; grade: number; system: string; track: string | null };

export async function getStudentSubjectSlugs(profile: Profile): Promise<string[]> {
  const track =
    profile.track ??
    (profile.stage === "SECONDARY" && profile.grade >= 2
      ? profile.system === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE"
      : null);

  return [...new Set((await getCurriculum())
    .filter((item) =>
      item.stage === profile.stage.toLowerCase() &&
      item.grade === String(profile.grade) &&
      (item.system === "all" || item.system === profile.system.toLowerCase()) &&
      (item.track === "all" || item.track === track?.toLowerCase()))
    .map((item) => item.slug))];
}
