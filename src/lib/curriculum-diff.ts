type Entry = { slug: string; stage: string; grade: number; system: string; track: string };

const keyOf = (e: Entry) => [e.slug, e.stage, e.grade, e.system, e.track].join("|");
const separate = (e: Entry) => e.stage === "SECONDARY" && e.grade >= 2;
// The second general year has no mathematics branch
const obsolete = (e: Entry) => separate(e) && e.grade === 2 && e.system === "GENERAL" && e.track === "MATH";

// Compares the secondary years with the standard curriculum
export function diffCurriculum<S extends Entry, D extends Entry>(standard: S[], stored: D[]) {
  const have = new Set(stored.map(keyOf));
  const known = new Set(standard.map(keyOf));
  return {
    missing: standard.filter((e) => e.stage === "SECONDARY" && !have.has(keyOf(e))),
    untagged: stored.filter((e) => separate(e) && e.system === "ALL"),
    obsolete: stored.filter(obsolete),
    extra: stored.filter((e) => separate(e) && e.system !== "ALL" && !obsolete(e) && !known.has(keyOf(e))),
  };
}
