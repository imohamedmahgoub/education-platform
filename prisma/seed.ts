import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const subjects = [
  { slug: "math", nameAr: "الرياضيات", nameEn: "Mathematics" },
  { slug: "physics", nameAr: "الفيزياء", nameEn: "Physics" },
  { slug: "chemistry", nameAr: "الكيمياء", nameEn: "Chemistry" },
  { slug: "biology", nameAr: "الأحياء", nameEn: "Biology" },
  { slug: "arabic", nameAr: "اللغة العربية", nameEn: "Arabic" },
];

async function main() {
  for (const subject of subjects) {
    await prisma.subject.upsert({
      where: { slug: subject.slug },
      update: { nameAr: subject.nameAr, nameEn: subject.nameEn },
      create: subject,
    });
  }
  console.log(`Seeded ${subjects.length} subjects`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
