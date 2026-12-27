import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import { getEffectiveStudentTrack, getEligibleCurriculumItems } from "@/lib/student-curriculum";
import { isLiveSessionAvailable, isLiveSessionInProgress } from "@/lib/live-sessions";
import { logoutAction } from "@/lib/auth/actions";
import StudentDashboardContent from "./student-dashboard-content";

export const instant = false;

async function StudentDashboard() {
  const user = await requireAuth("/login?redirectTo=%2Fstudent");

  if (user.role !== "STUDENT") {
    redirect("/");
  }

  const student = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      studentProfile: true,
      enrollments: {
        where: {
          course: {
            isPublished: true,
            teacher: {
              applicationStatus: "APPROVED",
              user: { isActive: true },
            },
          },
        },
        orderBy: { enrolledAt: "desc" },
        include: {
          course: {
            include: {
              subject: true,
              _count: {
                select: { lessons: true },
              },
              liveSessions: { where: { status: { in: ["LIVE", "SCHEDULED"] } }, orderBy: { startsAt: "asc" } },
              teacher: {
                include: {
                  user: {
                    select: { name: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!student?.studentProfile) {
    redirect("/");
  }

  const profile = student.studentProfile;
  const unreadNotificationsCount = await prisma.notification.count({
    where: { userId: user.id, readAt: null, type: { not: "MESSAGE" } },
  });
  const curriculum = await getCurriculum();

  const stage = profile.stage.toLowerCase();
  const system = profile.system.toLowerCase();
  const track = getEffectiveStudentTrack(profile)?.toLowerCase() ?? null;
  const subjects = getEligibleCurriculumItems(profile, curriculum);

  const courseIds = student.enrollments.map(({ course }) => course.id);
  const progressRecords = courseIds.length
    ? await prisma.lessonProgress.findMany({
        where: {
          studentId: user.id,
          lesson: { courseId: { in: courseIds } },
        },
        orderBy: { lastAccessedAt: "desc" },
        select: {
          completedAt: true,
          lesson: { select: { courseId: true, title: true } },
        },
      })
    : [];

  const completedByCourse = new Map<string, number>();
  for (const record of progressRecords) {
    if (record.completedAt) {
      const courseId = record.lesson.courseId;
      completedByCourse.set(courseId, (completedByCourse.get(courseId) ?? 0) + 1);
    }
  }

  const courses = student.enrollments.map(({ course, enrolledAt }) => ({
    id: course.id,
    title: course.title,
    enrolledAt: enrolledAt.toISOString(),
    description: course.description ?? "",
    subjectAr: course.subject.nameAr,
    subjectEn: course.subject.nameEn,
    subjectIcon: course.subject.icon,
    teacherName: course.teacher.user.name,
    price: course.price.toString(),
    lessonCount: course._count.lessons,
    completedLessonCount: completedByCourse.get(course.id) ?? 0,
    progressPercentage: course._count.lessons
      ? Math.round(((completedByCourse.get(course.id) ?? 0) / course._count.lessons) * 100)
      : 0,
  }));

  const upcomingSessions = student.enrollments.flatMap(({ course }) =>
    course.liveSessions.filter((session) => isLiveSessionAvailable(session)).map((session) => ({
      id: session.id, courseId: course.id, title: session.title, courseTitle: course.title,
      startsAt: session.startsAt.toISOString(), durationMinutes: session.durationMinutes,
      isLive: isLiveSessionInProgress(session), status: session.status,
    }))
  ).sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()).slice(0, 6);

  // The latest unfinished lesson; the player itself reopens it at the saved second
  const last = progressRecords.find((record) => !record.completedAt) ?? progressRecords[0];
  const lastCourse = courses.find((course) => course.id === last?.lesson.courseId);
  const resume = last && lastCourse
    ? { courseId: lastCourse.id, courseTitle: lastCourse.title, lessonTitle: last.lesson.title, progressPercentage: lastCourse.progressPercentage }
    : null;

  const totalLessons = courses.reduce(
    (total, course) => total + course.lessonCount,
    0
  );

  return (
    <StudentDashboardContent
      studentName={student.name}
      resume={resume}
      email={student.email ?? ""}
      joinedAt={student.createdAt.toISOString()}
      totalLessons={totalLessons}
      upcomingSessions={upcomingSessions}
      phone={student.phone ?? ""}
      stage={stage}
      grade={profile.grade}
      system={system}
      track={track}
      courses={courses}
      unreadNotificationsCount={unreadNotificationsCount}
      subjects={subjects.map((subject) => ({
        slug: subject.slug,
        ar: subject.ar,
        en: subject.en,
        icon: subject.icon,
      }))}
      onLogout={logoutAction}
    />
  );
}

function DashboardFallback() {
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-7xl animate-pulse space-y-6">
        <div className="h-10 w-64 rounded-xl bg-slate-200" />
        <div className="h-36 rounded-3xl bg-slate-200" />
        <div className="grid gap-5 md:grid-cols-3">
          <div className="h-40 rounded-2xl bg-slate-200" />
          <div className="h-40 rounded-2xl bg-slate-200" />
          <div className="h-40 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </main>
  );
}

export default function StudentPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <StudentDashboard />
    </Suspense>
  );
}
