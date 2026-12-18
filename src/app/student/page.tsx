import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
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
        orderBy: { enrolledAt: "desc" },
        include: {
          course: {
            include: {
              subject: true,
              _count: {
                select: { lessons: true },
              },
              liveSessions: {
                where: {
                  startsAt: { gte: new Date() },
                  status: "SCHEDULED",
                },
                orderBy: { startsAt: "asc" },
                take: 3,
              },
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
    where: { userId: user.id, readAt: null },
  });
  const curriculum = await getCurriculum();

  const stage = profile.stage.toLowerCase();
  const system = profile.system.toLowerCase();

  const effectiveTrack =
    profile.track ??
    (profile.stage === "SECONDARY" && profile.grade >= 2
      ? profile.system === "BACCALAUREATE"
        ? "MEDICINE"
        : "SCIENCE"
      : null);

  const track = effectiveTrack?.toLowerCase() ?? null;

  const subjects = curriculum.filter((item) => {
    const matchesStage = item.stage === stage;
    const matchesGrade = item.grade === String(profile.grade);
    const matchesSystem = item.system === "all" || item.system === system;
    const matchesTrack =
      item.track === "all" || (track !== null && item.track === track);

    return matchesStage && matchesGrade && matchesSystem && matchesTrack;
  });

  const courseIds = student.enrollments.map(({ course }) => course.id);
  const progressRecords = courseIds.length
    ? await prisma.lessonProgress.findMany({
        where: {
          studentId: user.id,
          lesson: { courseId: { in: courseIds } },
        },
        select: {
          completedAt: true,
          lesson: { select: { courseId: true } },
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
    course.liveSessions.map((session) => ({
      id: session.id,
      title: session.title,
      courseTitle: course.title,
      startsAt: session.startsAt.toISOString(),
      durationMinutes: session.durationMinutes,
      meetingUrl: session.meetingUrl,
    }))
  ).sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );

  const totalLessons = courses.reduce(
    (total, course) => total + course.lessonCount,
    0
  );

  return (
    <>
    <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-4 sm:px-6">
      <Link href="/notifications" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700">🔔 الإشعارات / Notifications</Link>
    </div>
    <StudentDashboardContent
      studentName={student.name}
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
        category: subject.category,
      }))}
      onLogout={logoutAction}
    />
    </>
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
