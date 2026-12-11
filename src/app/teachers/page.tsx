import { prisma } from "@/lib/prisma";
import TeachersContent from "./teachers-content";

export default async function TeachersPage() {
  const [teacherRecords, subjectRecords] = await Promise.all([
    prisma.teacherProfile.findMany({
      where: {
        applicationStatus: "APPROVED",
        user: { isActive: true },
      },
      orderBy: { user: { name: "asc" } },
      select: {
        id: true,
        user: { select: { name: true } },
        subjects: {
          select: { slug: true, nameAr: true, nameEn: true },
        },
      },
    }),
    prisma.subject.findMany({
      where: {
        teachers: {
          some: {
            applicationStatus: "APPROVED",
            user: { isActive: true },
          },
        },
      },
      orderBy: { nameAr: "asc" },
      select: { slug: true, nameAr: true, nameEn: true },
    }),
  ]);

  return (
    <TeachersContent
      teachers={teacherRecords.map((teacher) => ({
        id: teacher.id,
        name: teacher.user.name,
        subjects: teacher.subjects.map((subject) => ({
          slug: subject.slug,
          ar: subject.nameAr,
          en: subject.nameEn,
        })),
      }))}
      subjects={subjectRecords.map((subject) => ({
        value: subject.slug,
        ar: subject.nameAr,
        en: subject.nameEn,
      }))}
    />
  );
}
