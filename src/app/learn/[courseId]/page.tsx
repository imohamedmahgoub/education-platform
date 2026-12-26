import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import CoursePlayer from "./course-player";

type Props = {
  params: Promise<{ courseId: string }>;
};

export const instant = false;

export default async function CoursePlayerPage({ params }: Props) {
  const { courseId } = await params;
  const user = await requireRole(
    "STUDENT",
    "/",
    `/login?redirectTo=${encodeURIComponent(`/learn/${courseId}`)}`,
  );

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: user.id,
      courseId,
      course: {
        isPublished: true,
        teacher: {
          applicationStatus: "APPROVED",
          user: { isActive: true },
        },
      },
    },
    select: {
      enrolledAt: true,
      course: {
        select: {
          id: true,
          title: true,
          description: true,
          subject: { select: { nameAr: true, nameEn: true, icon: true } },
          teacher: {
            select: { user: { select: { name: true } } },
          },
          lessons: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              title: true,
              videoUrl: true,
              durationSeconds: true,
              position: true,
              attachments: { orderBy: { createdAt: "asc" }, select: { id: true, fileName: true } },
            },
          },
          assessments: {
            where: { isPublished: true },
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              title: true,
              kind: true,
              submissions: { where: { studentId: user.id }, select: { score: true, total: true } },
            },
          },
        },
      },
    },
  });

  if (!enrollment) notFound();

  const progressRecords = await prisma.lessonProgress.findMany({
    where: {
      studentId: user.id,
      lesson: { courseId },
    },
    orderBy: { lastAccessedAt: "desc" },
    select: {
      lessonId: true,
      positionSeconds: true,
      completedAt: true,
      lastAccessedAt: true,
    },
  });

  const resumeRecord =
    progressRecords.find((record) => !record.completedAt) ?? progressRecords[0] ?? null;

  return (
    <CoursePlayer
      progress={{
        records: progressRecords.map((record) => ({
          lessonId: record.lessonId,
          positionSeconds: record.positionSeconds,
          completed: Boolean(record.completedAt),
        })),
        resumeLessonId: resumeRecord?.lessonId ?? null,
        resumePositionSeconds: resumeRecord?.positionSeconds ?? 0,
      }}
      course={{
        id: enrollment.course.id,
        title: enrollment.course.title,
        description: enrollment.course.description ?? "",
        subjectAr: enrollment.course.subject.nameAr,
        subjectEn: enrollment.course.subject.nameEn,
        subjectIcon: enrollment.course.subject.icon,
        teacherName: enrollment.course.teacher.user.name,
        lessons: enrollment.course.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          videoUrl: lesson.videoUrl,
          durationSeconds: lesson.durationSeconds,
          attachments: lesson.attachments,
        })),
        assessments: enrollment.course.assessments.map(({ submissions, ...item }) => ({
          ...item,
          submission: submissions[0] ?? null,
        })),
      }}
    />
  );
}
