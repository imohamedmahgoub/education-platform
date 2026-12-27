import { getStudentSubjectSlugs } from "@/lib/student-subjects";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import { isLiveSessionAvailable, isLiveSessionInProgress } from "@/lib/live-sessions";
import { logoutAction } from "@/lib/auth/actions";
import HomeContent from "./home-content";
import StudentHomeContent from "./student-home-content";
import AdminHomeContent from "./admin/admin-home-content";
import TeacherHomeContent from "./teacher/teacher-home-content";

export const instant = false;

async function HomePageContent() {
  const user = await getCurrentUser();

  if (user?.role === "ADMIN") {
    const chartStart = new Date();
    chartStart.setDate(1);
    chartStart.setHours(0, 0, 0, 0);
    chartStart.setMonth(chartStart.getMonth() - 5);

    const [
      students,
      teachers,
      pendingTeachers,
      approvedTeachers,
      rejectedTeachers,
      admins,
      courses,
      publishedCourses,
      subjects,
      sessions,
      recentRegistrations,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.teacherProfile.count(),
      prisma.teacherProfile.count({ where: { applicationStatus: "PENDING" } }),
      prisma.teacherProfile.count({ where: { applicationStatus: "APPROVED" } }),
      prisma.teacherProfile.count({ where: { applicationStatus: "REJECTED" } }),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.course.count(),
      prisma.course.count({ where: { isPublished: true } }),
      prisma.subject.count({ where: { curriculum: { some: { category: "MAIN" } } } }),
      prisma.liveSession.count(),
      prisma.user.findMany({
        where: { createdAt: { gte: chartStart } },
        select: { createdAt: true },
      }),
    ]);

    const monthlyRegistrations = Array.from({ length: 6 }, (_, index) => {
      const month = new Date(chartStart.getFullYear(), chartStart.getMonth() + index, 1);
      const count = recentRegistrations.filter(item =>
        item.createdAt.getFullYear() === month.getFullYear() &&
        item.createdAt.getMonth() === month.getMonth()
      ).length;

      return {
        label: new Intl.DateTimeFormat("en-US", { month: "short" }).format(month),
        count,
      };
    });

    return (
      <AdminHomeContent
        name={user.name}
        students={students}
        teachers={teachers}
        pendingTeachers={pendingTeachers}
        approvedTeachers={approvedTeachers}
        rejectedTeachers={rejectedTeachers}
        admins={admins}
        courses={courses}
        publishedCourses={publishedCourses}
        subjects={subjects}
        sessions={sessions}
        monthlyRegistrations={monthlyRegistrations}
      />
    );
  }

  if (user?.role === "TEACHER") {
    const applicationStatus = user.teacherProfile?.applicationStatus;

    if (applicationStatus === "APPROVED") {
      return <TeacherHomeContent name={user.name} />;
    }

  }

  if (!user || user.role !== "STUDENT") {
    const coreSubjects = Array.from(
      new Map(
        (await getCurriculum())
          .filter((item) => item.category === "main")
          .map((item) => [item.slug, item])
      ).values()
    );
    return (
      <HomeContent
        isAuthenticated={!!user}
        accountRole={user?.role ?? null}
        teacherApplicationStatus={user?.teacherProfile?.applicationStatus ?? null}
        subjects={coreSubjects.map(({ slug, ar, en, icon }) => ({ slug, ar, en, icon }))}
      />
    );
  }

  const student = await prisma.user.findUnique({
    where: { id: user.id },
    include: { studentProfile: true },
  });

  if (!student?.studentProfile) {
    const coreSubjects = Array.from(
      new Map(
        (await getCurriculum())
          .filter((item) => item.category === "main")
          .map((item) => [item.slug, item])
      ).values()
    );
    return (
      <HomeContent
        isAuthenticated
        subjects={coreSubjects.map(({ slug, ar, en, icon }) => ({ slug, ar, en, icon }))}
      />
    );
  }

  const profile = student.studentProfile;
  const now = new Date();

  const effectiveTrack =
    profile.track ??
    (profile.stage === "SECONDARY" && profile.grade >= 2
      ? profile.system === "BACCALAUREATE"
        ? "MEDICINE"
        : "SCIENCE"
      : null);

  const curriculum = await getCurriculum();

  const subjects = curriculum.filter((item) => {
    const matchesStage = item.stage === profile.stage.toLowerCase();
    const matchesGrade = item.grade === String(profile.grade);
    const matchesSystem =
      item.system === "all" || item.system === profile.system.toLowerCase();
    const matchesTrack =
      item.track === "all" ||
      (effectiveTrack !== null &&
        item.track === effectiveTrack.toLowerCase());

    const matchesCategory = item.category === "main";

    return matchesCategory && matchesStage && matchesGrade && matchesSystem && matchesTrack;
  });

  const subjectSlugs = subjects.map((subject) => subject.slug);

  const [availableCourses, availableTeachers, liveSessions] =
    await Promise.all([
      prisma.course.findMany({
        where: {
          stage: profile.stage,
          grade: profile.grade,
          isPublished: true,
          subject: {
            slug: { in: subjectSlugs },
          },
          teacher: {
            applicationStatus: "APPROVED",
            user: { isActive: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: {
          subject: true,
          teacher: {
            include: {
              user: { select: { name: true } },
            },
          },
          _count: { select: { lessons: true } },
        },
      }),

      prisma.teacherProfile.findMany({
        where: {
          applicationStatus: "APPROVED",
          user: { isActive: true },
          OR: [
            {
              subjects: {
                some: { slug: { in: subjectSlugs } },
              },
            },
            {
              courses: {
                some: {
                  stage: profile.stage,
                  grade: profile.grade,
                  isPublished: true,
                },
              },
            },
          ],
        },
        take: 6,
        orderBy: { user: { name: "asc" } },
        select: {
          id: true,
          bio: true,
          avatarUrl: true,
          user: { select: { name: true } },
          subjects: {
            select: {
              nameAr: true,
              nameEn: true,
            },
          },
        },
      }),

      prisma.liveSession.findMany({
        where: {
          course: {
            stage: profile.stage,
            grade: profile.grade,
            subject: { slug: { in: await getStudentSubjectSlugs(profile) } },
            isPublished: true,
            teacher: {
              applicationStatus: "APPROVED",
              user: { isActive: true },
            },
          },
          status: { in: ["LIVE", "SCHEDULED"] },
        },
        orderBy: { startsAt: "asc" },
        include: {
          course: {
            select: {
              id: true,
              title: true,
              enrollments: {
                where: { studentId: user.id },
                select: { id: true },
                take: 1,
              },
              teacher: {
                include: {
                  user: { select: { name: true } },
                },
              },
            },
          },
        },
      }),
    ]);

  return (
    <StudentHomeContent
      name={student.name}
      stage={profile.stage.toLowerCase() as "preparatory" | "secondary"}
      grade={profile.grade}
      system={profile.system.toLowerCase()}
      track={effectiveTrack?.toLowerCase() ?? null}
      subjects={subjects.map((subject) => ({
        slug: subject.slug,
        ar: subject.ar,
        en: subject.en,
        icon: subject.icon,
      }))}
      courses={availableCourses.map((course) => ({
        id: course.id,
        title: course.title,
        description: course.description ?? "",
        subjectNameAr: course.subject.nameAr,
        subjectNameEn: course.subject.nameEn,
        subjectIcon: course.subject.icon,
        teacherName: course.teacher.user.name,
        lessonCount: course._count.lessons,
      }))}
      teachers={availableTeachers.map((teacher) => ({
        id: teacher.id,
        name: teacher.user.name,
        bio: teacher.bio ?? "",
        avatarUrl: teacher.avatarUrl,
        subjects: teacher.subjects.map((subject) => ({
          ar: subject.nameAr,
          en: subject.nameEn,
        })),
      }))}
      sessions={liveSessions.filter((session) => isLiveSessionAvailable(session, now)).slice(0, 6).map((session) => ({
        id: session.id, title: session.title, courseId: session.course.id, courseTitle: session.course.title,
        teacherName: session.course.teacher.user.name, startsAt: session.startsAt.toISOString(),
        durationMinutes: session.durationMinutes,
        isLive: isLiveSessionInProgress(session, now),
      }))}
      onLogout={logoutAction}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomePageContent />
    </Suspense>
  );
}
