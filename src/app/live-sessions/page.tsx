import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { isLiveSessionAvailable, isLiveSessionInProgress } from "@/lib/live-sessions";
import { getStudentSubjectSlugs } from "@/lib/student-subjects";
import LiveSessionsContent from "./live-sessions-content";

export const instant = false;

export default async function LiveSessionsPage() {
  const user = await requireAuth("/login?redirectTo=%2Flive-sessions");

  if (user.role !== "STUDENT") {
    redirect("/");
  }

  const student = await prisma.user.findUnique({
    where: { id: user.id },
    select: { studentProfile: true },
  });

  if (!student?.studentProfile) {
    redirect("/student");
  }

  const profile = student.studentProfile;
  const now = new Date();
  const slugs = await getStudentSubjectSlugs(profile);

  const sessions = await prisma.liveSession.findMany({
    where: {
      course: {
        stage: profile.stage,
        grade: profile.grade,
        subject: { slug: { in: slugs } },
        isPublished: true,
        teacher: {
          applicationStatus: "APPROVED",
          user: { isActive: true },
        },
      },
      status: { in: ["LIVE", "SCHEDULED"] },
    },
    orderBy: [{ status: "desc" }, { startsAt: "asc" }],
    include: {
      course: {
        select: {
          id: true,
          title: true,
          teacher: {
            select: {
              user: { select: { name: true } },
            },
          },
          enrollments: {
            where: { studentId: user.id },
            select: { id: true },
            take: 1,
          },
        },
      },
    },
  });

  return (
    <LiveSessionsContent
      sessions={sessions.filter((session) => isLiveSessionAvailable(session, now)).map((session) => ({
        id: session.id, title: session.title, courseId: session.course.id, courseTitle: session.course.title,
        teacherName: session.course.teacher.user.name, startsAt: session.startsAt.toISOString(),
        durationMinutes: session.durationMinutes, isLive: isLiveSessionInProgress(session, now),
        isEnrolled: session.course.enrollments.length > 0,
      }))}
    />
  );
}
