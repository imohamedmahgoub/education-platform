// Which stage, grade, system and track combinations a student can have.
// Used by registration and by the account page.
type Track = "SCIENCE" | "MATH" | "LITERATURE" | "MEDICINE" | "ENGINEERING" | "BUSINESS" | "ARTS";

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
  if (grade === 3 && system !== "GENERAL") return { error: "system" };

  const allowed: string[] = system === "GENERAL"
    ? ["SCIENCE", "MATH", "LITERATURE"]
    : ["MEDICINE", "ENGINEERING", "BUSINESS", "ARTS"];
  if (!allowed.includes(input.track)) return { error: "track" };
  return { data: { stage, grade, system, track: input.track as Track } };
}
