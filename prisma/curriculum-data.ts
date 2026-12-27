// The standard curriculum, used by the seed and by `npm run curriculum:check`
type Stage = "PREPARATORY" | "SECONDARY";
type System = "ALL" | "GENERAL" | "BACCALAUREATE";
type Track =
  | "ALL" | "SCIENCE" | "MATH" | "LITERATURE"
  | "MEDICINE" | "ENGINEERING" | "BUSINESS" | "ARTS";

export type Row = {
  slug: string;
  stage: Stage;
  grade: number;
  system: System;
  track: Track;
  category: "MAIN" | "PASS";
  position: number;
  nameAr?: string;
  nameEn?: string;
};

export const rows: Row[] = [];

function override(slug: string, stage: Stage, system: System) {
  if (slug === "english" && stage === "SECONDARY") {
    return { nameAr: "اللغة الأجنبية الأولى", nameEn: "First Foreign Language" };
  }
  if (slug === "psychology" && system === "GENERAL") {
    return { nameAr: "علم النفس والاجتماع", nameEn: "Psychology and Sociology" };
  }
  return {};
}

function add(
  stage: Stage,
  grade: number,
  system: System,
  track: Track,
  main: string[],
  pass: string[] = []
) {
  const all: [string, "MAIN" | "PASS"][] = [
    ...main.map((s): [string, "MAIN"] => [s, "MAIN"]),
    ...pass.map((s): [string, "PASS"] => [s, "PASS"]),
  ];
  all.forEach(([slug, category], position) => {
    rows.push({ slug, stage, grade, system, track, category, position, ...override(slug, stage, system) });
  });
}

const secondaryPass = ["religion", "second-language", "national-education"];

// الإعدادي
for (const grade of [1, 2, 3]) {
  add("PREPARATORY", grade, "ALL", "ALL", ["arabic", "english", "math", "science", "social", "religion", "ict"]);
}

// أولى ثانوي
add("SECONDARY", 1, "ALL", "ALL",
  ["arabic", "english", "history", "math", "integrated-science", "philosophy"],
  ["religion", "second-language", "programming"]);

// تانية ثانوي - عام
add("SECONDARY", 2, "GENERAL", "SCIENCE",
  ["arabic", "english", "math", "history", "chemistry", "physics"], secondaryPass);
add("SECONDARY", 2, "GENERAL", "MATH",
  ["arabic", "english", "math", "history", "chemistry", "physics"], secondaryPass);
add("SECONDARY", 2, "GENERAL", "LITERATURE",
  ["arabic", "english", "history", "geography", "psychology", "math"], secondaryPass);

// تانية ثانوي - بكالوريا
add("SECONDARY", 2, "BACCALAUREATE", "ALL", ["arabic", "english", "history"], ["financial-culture", "pe"]);
add("SECONDARY", 2, "BACCALAUREATE", "MEDICINE", ["physics"]);
add("SECONDARY", 2, "BACCALAUREATE", "ENGINEERING", ["chemistry"]);
add("SECONDARY", 2, "BACCALAUREATE", "BUSINESS", ["accounting"]);
add("SECONDARY", 2, "BACCALAUREATE", "ARTS", ["psychology"]);

// تالتة ثانوي
add("SECONDARY", 3, "GENERAL", "SCIENCE", ["arabic", "english", "biology", "chemistry", "physics"], secondaryPass);
add("SECONDARY", 3, "GENERAL", "MATH", ["arabic", "english", "math", "chemistry", "physics"], secondaryPass);
add("SECONDARY", 3, "GENERAL", "LITERATURE", ["arabic", "english", "history", "geography", "statistics"], secondaryPass);

