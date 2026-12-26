import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import TeachersContent from "./teachers-content";

export default async function TeachersPage() {
  const user = await getCurrentUser();
  const profile =
    user?.role === "STUDENT"
      ? await prisma.studentProfile.findUnique({
          where: { userId: user.id },
          select: { stage: true, grade: true },
        })
      : null;

  const [teacherRecords, subjectRecords] = await Promise.all([
    prisma.teacherProfile.findMany({
      where: {
        applicationStatus: "APPROVED",
        user: { isActive: true },
      },
      orderBy: { user: { name: "asc" } },
      select: {
        id: true,
        bio: true,
        avatarUrl: true,
        qualification: true,
        experienceYears: true,
        user: { select: { name: true } },
        // Students only count the courses of their own grade
        _count: {
          select: {
            courses: {
              where: {
                isPublished: true,
                ...(profile ? { stage: profile.stage, grade: profile.grade } : {}),
              },
            },
          },
        },
        subjects: {
          select: { slug: true, nameAr: true, nameEn: true },
        },
      },
    }),
    prisma.subject.findMany({
      orderBy: { nameAr: "asc" },
      select: { slug: true, nameAr: true, nameEn: true },
    }),
  ]);

  return (
    <TeachersContent
      isStudent={user?.role === "STUDENT"}
      teachers={teacherRecords.map((teacher) => ({
        id: teacher.id,
        name: teacher.user.name,
        bio: teacher.bio ?? "",
        avatarUrl: teacher.avatarUrl,
        qualification: teacher.qualification ?? "",
        experienceYears: teacher.experienceYears,
        courseCount: teacher._count.courses,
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
