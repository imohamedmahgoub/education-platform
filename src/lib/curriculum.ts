import { prisma } from "@/lib/prisma";

export type CurriculumItem = {
  slug: string;
  ar: string;
  en: string;
  icon: string;
  category: "main" | "pass" | "activity";
  stage: "preparatory" | "secondary";
  grade: string;
  system: "all" | "general" | "baccalaureate";
  track: string;
  position: number;
};

export async function getCurriculum(): Promise<CurriculumItem[]> {
  const entries = await prisma.curriculumEntry.findMany({
    include: { subject: true },
    orderBy: { position: "asc" },
  });

  return entries.map((e) => ({
    slug: e.subject.slug,
    ar: e.nameAr ?? e.subject.nameAr,
    en: e.nameEn ?? e.subject.nameEn,
    icon: e.subject.icon,
    category: e.category.toLowerCase() as CurriculumItem["category"],
    stage: e.stage.toLowerCase() as CurriculumItem["stage"],
    grade: String(e.grade),
    system: e.system.toLowerCase() as CurriculumItem["system"],
    track: e.track.toLowerCase(),
    position: e.position,
  }));
}

export type SubjectDetails = {
  slug: string;
  ar: string;
  en: string;
  icon: string;
  descriptionAr: string;
  descriptionEn: string;
};

export async function getSubject(slug: string): Promise<SubjectDetails | null> {
  const subject = await prisma.subject.findUnique({ where: { slug } });

  if (!subject) return null;

  return {
    slug: subject.slug,
    ar: subject.nameAr,
    en: subject.nameEn,
    icon: subject.icon,
    descriptionAr: subject.descriptionAr,
    descriptionEn: subject.descriptionEn,
  };
}
