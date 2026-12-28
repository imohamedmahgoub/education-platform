// npm run curriculum:check            shows the problems without changing anything
// npm run curriculum:check -- --fix   adds missing rows and removes "all systems" rows
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { rows, subjects as standardSubjects } from "../prisma/curriculum-data";
import { diffCurriculum } from "../src/lib/curriculum-diff";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const existing = await prisma.subject.findMany({ select: { slug: true } });
  const newSubjects = standardSubjects.filter((s) => !existing.some((e) => e.slug === s.slug));
  const stored = (await prisma.curriculumEntry.findMany({ include: { subject: true } }))
    .map((e) => ({ id: e.id, slug: e.subject.slug, stage: e.stage, grade: e.grade, system: e.system, track: e.track }));
  const { missing, untagged, obsolete, extra } = diffCurriculum(rows, stored);

  const show = (title: string, list: { slug: string; grade: number; system: string; track: string }[]) => {
    console.log(`\n${title}: ${list.length}`);
    for (const e of list) console.log(`  grade ${e.grade}  ${e.system}  ${e.track}  ${e.slug}`);
  };
  console.log(`Missing subjects: ${newSubjects.length} ${newSubjects.map((s) => s.slug).join(" ")}`);
  show("Missing from your database", missing);
  show("No longer used (mathematics branch in the second year)", obsolete);
  show('Marked "all systems" (now ignored in grades 2 and 3)', untagged);
  show("Added by you (never changed by this command)", extra);

  if (!process.argv.includes("--fix")) {
    console.log("\nNothing was changed. To fix: npm run curriculum:check -- --fix");
    return;
  }

  if (newSubjects.length) await prisma.subject.createMany({ data: newSubjects, skipDuplicates: true });
  const ids = new Map((await prisma.subject.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]));
  const data = missing.flatMap(({ slug, ...rest }) => {
    const subjectId = ids.get(slug);
    if (!subjectId) console.log(`Skipped "${slug}": no such subject.`);
    return subjectId ? [{ subjectId, ...rest }] : [];
  });
  const remove = [...untagged, ...obsolete].map((e) => e.id);
  await prisma.$transaction([
    prisma.curriculumEntry.createMany({ data, skipDuplicates: true }),
    prisma.curriculumEntry.deleteMany({ where: { id: { in: remove } } }),
  ]);
  console.log(`\nAdded ${newSubjects.length} subjects and ${data.length} rows, removed ${remove.length}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
