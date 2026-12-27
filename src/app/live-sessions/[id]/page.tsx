import { getStudentSubjectSlugs } from "@/lib/student-subjects";
import { notFound, redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getLiveSessionEndAt, isLiveSessionAvailable, isLiveSessionInProgress } from "@/lib/live-sessions";
import LiveSessionRoomContent from "./live-session-room-content";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export default async function LiveSessionRoomPage({ params }: Props) {
  const { id } = await params;
  const user = await requireAuth("/login?redirectTo=" + encodeURIComponent("/live-sessions/" + id));

  if (user.role !== "STUDENT") redirect("/");
  const student = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    select: { stage: true, grade: true, system: true, track: true },
  });
  if (!student) redirect("/student");

  const slugs = await getStudentSubjectSlugs(student);

  const session = await prisma.liveSession.findFirst({
    where: {
      id,
      course: {
        stage: student.stage,
        grade: student.grade,
        subject: { slug: { in: slugs } },
        isPublished: true,
        teacher: { applicationStatus: "APPROVED", user: { isActive: true } },
      },
    },
    select: {
      id: true, title: true, startsAt: true, durationMinutes: true, status: true, meetingUrl: true,
      course: {
        select: {
          id: true, title: true,
          teacher: { select: { user: { select: { name: true } } } },
          enrollments: { where: { studentId: user.id }, select: { id: true }, take: 1 },
        },
      },
    },
  });
  if (!session) notFound();

  const now = new Date();
  const available = isLiveSessionAvailable(session, now);
  const inProgress = isLiveSessionInProgress(session, now);
  const isEnrolled = session.course.enrollments.length > 0;
  let safeMeetingUrl: string | null = null;

  if (available && inProgress && isEnrolled && session.meetingUrl) {
    try {
      const parsed = new URL(session.meetingUrl);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") safeMeetingUrl = parsed.toString();
    } catch {
      safeMeetingUrl = null;
    }
  }

  return (
    <LiveSessionRoomContent
      session={{
        id: session.id, title: session.title, courseId: session.course.id, courseTitle: session.course.title,
        teacherName: session.course.teacher.user.name, startsAt: session.startsAt.toISOString(),
        durationMinutes: session.durationMinutes, status: session.status, isEnrolled, meetingUrl: safeMeetingUrl,
      }}
      initialNow={now.getTime()}
      endAt={getLiveSessionEndAt(session)}
    />
  );
}
