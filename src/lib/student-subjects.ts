import { getCurriculum } from "@/lib/curriculum";
import { getEffectiveStudentTrack, matchesSystem } from "@/lib/student-curriculum";

type Profile = { stage: string; grade: number; system: string; track: string | null };

export async function getStudentSubjectSlugs(profile: Profile): Promise<string[]> {
  const track = getEffectiveStudentTrack(profile);

  return [...new Set((await getCurriculum())
    .filter((item) =>
      item.stage === profile.stage.toLowerCase() &&
      item.grade === String(profile.grade) &&
      matchesSystem(item, profile.system.toLowerCase()) &&
      (item.track === "all" || item.track === track?.toLowerCase()))
    .map((item) => item.slug))];
}
