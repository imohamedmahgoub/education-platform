import { prisma } from "@/lib/prisma";
import CoursesContent from "./courses-content";

export default async function CoursesPage() {
  const [courseRecords, subjectRecords] = await Promise.all([
    prisma.course.findMany({
      where: {
        isPublished: true,
        teacher: {
          applicationStatus: "APPROVED",
          user: { isActive: true },
        },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        subject: {
          select: { slug: true, nameAr: true, nameEn: true },
        },
      },
    }),
    prisma.subject.findMany({
      where: {
        courses: {
          some: {
            isPublished: true,
            teacher: {
              applicationStatus: "APPROVED",
              user: { isActive: true },
            },
          },
        },
      },
      orderBy: { nameAr: "asc" },
      select: { slug: true, nameAr: true, nameEn: true },
    }),
  ]);

  return (
    <CoursesContent
      courses={courseRecords.map((course) => ({
        id: course.id,
        title: { ar: course.title, en: course.title },
        subject: course.subject.slug,
        subjectName: {
          ar: course.subject.nameAr,
          en: course.subject.nameEn,
        },
      }))}
      subjects={subjectRecords.map((subject) => ({
        value: subject.slug,
        ar: subject.nameAr,
        en: subject.nameEn,
      }))}
    />
  );
}
