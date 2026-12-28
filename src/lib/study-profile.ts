// Which stage, grade, system and track combinations a student can have.
// Used by registration and by the account page.
type Track = "SCIENCE" | "MATH" | "LITERATURE" | "MEDICINE" | "ENGINEERING" | "BUSINESS" | "ARTS";

export const STUDY_CHANGE_DAYS = 30;

// When the student may change their year or track again, or null if they may now
export function nextStudyChange(changedAt: Date | null, now = new Date()) {
  if (!changedAt) return null;
  const next = new Date(changedAt.getTime() + STUDY_CHANGE_DAYS * 24 * 60 * 60 * 1000);
  return next > now ? next : null;
}

// The tracks offered for a school year, in the order they are shown
export function tracksFor(stage: string, grade: number, system: string): Track[] {
  if (stage !== "SECONDARY" || grade === 1) return [];
  if (system === "BACCALAUREATE") return ["MEDICINE", "ENGINEERING", "BUSINESS", "ARTS"];
  // General science splits into science and mathematics only in the third year
  return grade === 2 ? ["SCIENCE", "LITERATURE"] : ["SCIENCE", "MATH", "LITERATURE"];
}

export type StudyProfile = {
  stage: "PREPARATORY" | "SECONDARY";
  grade: number;
  system: "GENERAL" | "BACCALAUREATE";
  track: Track | null;
};

type Input = { stage: string; grade: string; system: string; track: string };

export function parseStudyProfile(input: Input):
  | { data: StudyProfile }
  | { error: "stage" | "grade" | "system" | "track" } {
  const { stage } = input;
  const grade = Number(input.grade);
  if (stage !== "PREPARATORY" && stage !== "SECONDARY") return { error: "stage" };
  if (![1, 2, 3].includes(grade)) return { error: "grade" };
  if (stage === "PREPARATORY") return { data: { stage, grade, system: "GENERAL", track: null } };

  const system = input.system;
  if (system !== "GENERAL" && system !== "BACCALAUREATE") return { error: "system" };
  if (grade === 1) return input.track === "ALL" ? { data: { stage, grade, system, track: null } } : { error: "track" };
  const allowed: string[] = tracksFor(stage, grade, system);
  if (!allowed.includes(input.track)) return { error: "track" };
  return { data: { stage, grade, system, track: input.track as Track } };
}
