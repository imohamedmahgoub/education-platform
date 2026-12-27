import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

type Stage = "PREPARATORY" | "SECONDARY";
type System = "ALL" | "GENERAL" | "BACCALAUREATE";
type Track =
  | "ALL" | "SCIENCE" | "MATH" | "LITERATURE"
  | "MEDICINE" | "ENGINEERING" | "BUSINESS" | "ARTS";

const subjects = [
  { slug: "arabic", nameAr: "اللغة العربية", nameEn: "Arabic Language", icon: "📖", descriptionAr: "طوّر مهاراتك في القراءة والنصوص والنحو والتعبير.", descriptionEn: "Develop your reading, literature, grammar and writing skills." },
  { slug: "english", nameAr: "اللغة الإنجليزية", nameEn: "English Language", icon: "🔤", descriptionAr: "طوّر مهارات اللغة الإنجليزية في القراءة والكتابة والاستماع.", descriptionEn: "Improve your English reading, writing and listening skills." },
  { slug: "math", nameAr: "الرياضيات", nameEn: "Mathematics", icon: "📐", descriptionAr: "افهم المفاهيم الرياضية وتدرّب على حل المسائل خطوة بخطوة.", descriptionEn: "Understand mathematical concepts and practice problem-solving." },
  { slug: "science", nameAr: "العلوم", nameEn: "Science", icon: "🔬", descriptionAr: "اكتشف المفاهيم العلمية وتعرّف على العالم من حولك.", descriptionEn: "Explore scientific concepts and understand the world around you." },
  { slug: "social", nameAr: "الدراسات الاجتماعية", nameEn: "Social Studies", icon: "🌍", descriptionAr: "تعرّف على التاريخ والجغرافيا والمجتمع.", descriptionEn: "Explore history, geography and society." },
  { slug: "religion", nameAr: "التربية الدينية", nameEn: "Religious Education", icon: "📚", descriptionAr: "تابع دروس التربية الدينية والمفاهيم المقررة.", descriptionEn: "Explore the lessons and concepts in religious education." },
  { slug: "ict", nameAr: "الكمبيوتر وتكنولوجيا المعلومات", nameEn: "ICT", icon: "💻", descriptionAr: "تعرّف على أساسيات الكمبيوتر وتكنولوجيا المعلومات.", descriptionEn: "Learn computer fundamentals and information technology." },
  { slug: "history", nameAr: "التاريخ", nameEn: "History", icon: "🏛️", descriptionAr: "ادرس الأحداث التاريخية وافهم تأثيرها عبر الزمن.", descriptionEn: "Study historical events and understand their impact over time." },
  { slug: "integrated-science", nameAr: "العلوم المتكاملة", nameEn: "Integrated Science", icon: "🔬", descriptionAr: "اربط بين فروع العلوم المختلفة لفهم الظواهر من حولك.", descriptionEn: "Connect different branches of science to understand natural phenomena." },
  { slug: "philosophy", nameAr: "الفلسفة والمنطق", nameEn: "Philosophy and Logic", icon: "💭", descriptionAr: "نمّي مهارات التفكير النقدي والاستدلال المنطقي.", descriptionEn: "Develop critical thinking and logical reasoning skills." },
  { slug: "second-language", nameAr: "اللغة الأجنبية الثانية", nameEn: "Second Foreign Language", icon: "🌐", descriptionAr: "تعلّم مهارات اللغة الأجنبية الثانية.", descriptionEn: "Build your skills in a second foreign language." },
  { slug: "programming", nameAr: "البرمجة والذكاء الاصطناعي", nameEn: "Programming and AI", icon: "🤖", descriptionAr: "اكتشف أساسيات البرمجة ومفاهيم الذكاء الاصطناعي.", descriptionEn: "Explore programming fundamentals and artificial intelligence." },
  { slug: "pe", nameAr: "التربية الرياضية", nameEn: "Physical Education", icon: "⚽", descriptionAr: "تعرّف على موضوعات التربية الرياضية واللياقة البدنية.", descriptionEn: "Explore physical education and fitness topics." },
  { slug: "chemistry", nameAr: "الكيمياء", nameEn: "Chemistry", icon: "🧪", descriptionAr: "افهم تركيب المواد والتفاعلات الكيميائية.", descriptionEn: "Understand matter, its properties and chemical reactions." },
  { slug: "physics", nameAr: "الفيزياء", nameEn: "Physics", icon: "⚛️", descriptionAr: "ادرس القوانين الفيزيائية وتطبيقاتها في الحياة.", descriptionEn: "Study physical laws and their real-world applications." },
  { slug: "biology", nameAr: "الأحياء", nameEn: "Biology", icon: "🧬", descriptionAr: "اكتشف الكائنات الحية وأجهزة الجسم والعمليات الحيوية.", descriptionEn: "Explore living organisms, body systems and biological processes." },
  { slug: "geography", nameAr: "الجغرافيا", nameEn: "Geography", icon: "🌍", descriptionAr: "ادرس الظواهر الجغرافية والبيئة والسكان.", descriptionEn: "Study geographical features, environments and populations." },
  { slug: "psychology", nameAr: "علم النفس", nameEn: "Psychology", icon: "🧠", descriptionAr: "تعرّف على السلوك الإنساني والعمليات النفسية.", descriptionEn: "Explore human behavior and psychological processes." },
  { slug: "statistics", nameAr: "الإحصاء", nameEn: "Statistics", icon: "📊", descriptionAr: "تعلّم تحليل البيانات وقراءة النتائج الإحصائية.", descriptionEn: "Learn to analyze data and interpret statistical results." },
  { slug: "national-education", nameAr: "التربية الوطنية", nameEn: "National Education", icon: "🇪🇬", descriptionAr: "تعرّف على المواطنة والمجتمع والمؤسسات.", descriptionEn: "Explore citizenship, society and institutions." },
  { slug: "financial-culture", nameAr: "الثقافة المالية", nameEn: "Financial Literacy", icon: "💰", descriptionAr: "اكتسب مفاهيم أساسية لفهم المال والتعاملات المالية.", descriptionEn: "Build essential knowledge about money and financial decisions." },
  { slug: "accounting", nameAr: "المحاسبة", nameEn: "Accounting", icon: "🧾", descriptionAr: "تعرّف على المبادئ الأساسية للمحاسبة.", descriptionEn: "Learn the fundamentals of accounting." },
  { slug: "business-management", nameAr: "إدارة الأعمال", nameEn: "Business Management", icon: "💼", descriptionAr: "تعرّف على مبادئ الإدارة وتنظيم الأعمال.", descriptionEn: "Explore management principles and business organization." },
];

type Row = {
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

const rows: Row[] = [];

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

async function main() {
  for (const subject of subjects) {
    await prisma.subject.upsert({
      where: { slug: subject.slug },
      update: subject,
      create: subject,
    });
  }

  const ids = new Map(
    (await prisma.subject.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id])
  );

  const data = rows.map(({ slug, ...rest }) => {
    const subjectId = ids.get(slug);
    if (!subjectId) throw new Error(`Unknown subject slug: ${slug}`);
    return { subjectId, ...rest };
  });

  // Fill only an empty table, so admin edits are never wiped.
  if ((await prisma.curriculumEntry.count()) === 0) {
    await prisma.curriculumEntry.createMany({ data });
  }

  console.log(`Seeded ${subjects.length} subjects and ${data.length} curriculum entries`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
