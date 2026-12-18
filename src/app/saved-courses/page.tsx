import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { SavedCoursesContent } from "./saved-courses-content";

export const metadata = { title: "Saved Courses | EduHub" };
export const instant = false;

export default async function SavedCoursesPage() {
  const user = await requireRole("STUDENT", "/", "/login?redirectTo=%2Fsaved-courses");
  const saved = await prisma.savedCourse.findMany({
    where: {
      studentId: user.id,
      course: {
        isPublished: true,
        teacher: {
          applicationStatus: "APPROVED",
          user: { isActive: true },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    select: {
      course: {
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
          subject: { select: { nameAr: true, nameEn: true, icon: true } },
          teacher: { select: { user: { select: { name: true } } } },
          _count: { select: { lessons: true } },
        },
      },
    },
  });

  return (
    <SavedCoursesContent
      courses={saved.map(({ course }) => ({
        id: course.id,
        title: course.title,
        description: course.description ?? "",
        price: course.price.toString(),
        subjectAr: course.subject.nameAr,
        subjectEn: course.subject.nameEn,
        subjectIcon: course.subject.icon,
        teacherName: course.teacher.user.name,
        lessonCount: course._count.lessons,
      }))}
    />
  );
}
