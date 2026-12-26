import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import CourseMaterials from "./course-materials";

export const instant = false;

export default async function TeacherCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const user = await requireRole("TEACHER", "/");
  if (user.teacherProfile?.applicationStatus !== "APPROVED") redirect("/teacher/pending");

  const course = await prisma.course.findFirst({
    where: { id: courseId, teacher: { userId: user.id } },
    select: {
      id: true,
      title: true,
      lessons: {
        orderBy: { position: "asc" },
        // Never load the file bytes in a list
        select: { id: true, title: true, attachments: { orderBy: { createdAt: "asc" }, select: { id: true, fileName: true, sizeBytes: true } } },
      },
      assessments: {
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, kind: true, isPublished: true, _count: { select: { submissions: true } } },
      },
    },
  });
  if (!course) notFound();

  return <CourseMaterials course={course} />;
}
