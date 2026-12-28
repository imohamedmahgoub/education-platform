import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { rows, subjects } from "./curriculum-data";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });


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
