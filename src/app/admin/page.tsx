import Link from "next/link";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import AdminContent from "./admin-content";

export const metadata = { title: "إدارة EduHub" };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const admin = await requireRole("ADMIN");

  const params = await searchParams;
  const allowedTabs = ["overview", "teachers", "users", "subjects", "curriculum", "courses", "sessions"];
  const initialTab = allowedTabs.includes(params.tab ?? "") ? params.tab! : "overview";

  const now = new Date();
  const chartStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [
    usersCount,
    admins,
    recentRegistrations,
    studentsCount,
    teachersCount,
    pendingCount,
    approvedCount,
    rejectedCount,
    subjectsCount,
    coursesCount,
    publishedCoursesCount,
    pendingCoursesCount,
    sessionsCount,
    enrollmentsCount,
    applications,
    teachers,
    users,
    subjects,
    curriculumEntries,
    courses,
    liveSessions,
    auditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.findMany({ where: { createdAt: { gte: chartStart } }, select: { createdAt: true } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.teacherProfile.count(),
    prisma.teacherProfile.count({ where: { applicationStatus: "PENDING" } }),
    prisma.teacherProfile.count({ where: { applicationStatus: "APPROVED" } }),
    prisma.teacherProfile.count({ where: { applicationStatus: "REJECTED" } }),
    prisma.subject.count({ where: { curriculum: { some: { category: "MAIN" } } } }),
    prisma.course.count(),
    prisma.course.count({ where: { isPublished: true } }),
    prisma.course.count({ where: { isPublished: false } }),
    prisma.liveSession.count(),
    prisma.enrollment.count(),
    prisma.teacherProfile.findMany({
      where: { applicationStatus: "PENDING" },
      orderBy: { user: { createdAt: "desc" } },
      select: {
        id: true, bio: true, qualification: true, experienceYears: true,
        applicationStatus: true,
        user: { select: { name: true, email: true, phone: true, createdAt: true } },
        subjects: { select: { nameAr: true, nameEn: true } },
      },
    }),
    prisma.teacherProfile.findMany({
      orderBy: { user: { createdAt: "desc" } },
      select: {
        id: true, applicationStatus: true, qualification: true, experienceYears: true,
        user: { select: { name: true, email: true, phone: true, createdAt: true } },
        _count: { select: { courses: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 300,
      select: {
        id: true, name: true, email: true, phone: true, role: true, isActive: true, createdAt: true,
        studentProfile: { select: { stage: true, grade: true } },
        teacherProfile: { select: { applicationStatus: true, qualification: true, experienceYears: true } },
        enrollments: {
          orderBy: { enrolledAt: "desc" },
          select: {
            enrolledAt: true,
            course: {
              select: {
                id: true,
                title: true,
                stage: true,
                grade: true,
                subject: { select: { nameAr: true, nameEn: true } },
                teacher: { select: { user: { select: { name: true } } } },
              },
            },
          },
        },
      },
    }),
    prisma.subject.findMany({
      orderBy: { nameEn: "asc" },
      include: {
        _count: { select: { teachers: true, courses: true, curriculum: true } },
      },
    }),
    prisma.curriculumEntry.findMany({
      orderBy: [
        { stage: "asc" },
        { grade: "asc" },
        { system: "asc" },
        { track: "asc" },
        { position: "asc" },
      ],
      include: {
        subject: {
          select: { id: true, nameAr: true, nameEn: true, slug: true, icon: true },
        },
      },
    }),
    prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        subject: { select: { nameAr: true, nameEn: true } },
        teacher: { include: { user: { select: { name: true } } } },
        _count: { select: { lessons: true, enrollments: true, liveSessions: true } },
      },
    }),
    prisma.liveSession.findMany({
      orderBy: { startsAt: "desc" },
      include: {
        course: { select: { title: true } },
      },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ]);

  return (
    <>
    <div className="border-b bg-white px-6 py-3 text-right"><Link href="/admin/reviews" className="text-sm font-bold text-teal-800">Course review moderation →</Link></div>
    <AdminContent
      initialTab={initialTab}
      admin={{ name: admin.name, email: admin.email }}
      monthlyRegistrations={Array.from({ length: 6 }, (_, index) => {
        const month = new Date(chartStart.getFullYear(), chartStart.getMonth() + index, 1);
        return recentRegistrations.filter(({ createdAt }) =>
          createdAt.getFullYear() === month.getFullYear() && createdAt.getMonth() === month.getMonth()).length;
      })}
      stats={{
        users: usersCount, admins, students: studentsCount, teachers: teachersCount,
        pending: pendingCount, approved: approvedCount, rejected: rejectedCount,
        subjects: subjectsCount, courses: coursesCount,
        publishedCourses: publishedCoursesCount, pendingCourses: pendingCoursesCount, sessions: sessionsCount,
        enrollments: enrollmentsCount,
      }}
      applications={applications.map((x) => ({
        ...x, user: { ...x.user, createdAt: x.user.createdAt.toISOString() },
      }))}
      teachers={teachers.map((x) => ({
        ...x, user: { ...x.user, createdAt: x.user.createdAt.toISOString() },
      }))}
      users={users.map((x) => ({ ...x, createdAt: x.createdAt.toISOString(), enrollments: x.enrollments.map((e) => ({ ...e, enrolledAt: e.enrolledAt.toISOString() })) }))}
      subjects={subjects}
      curriculumEntries={curriculumEntries}
      courses={courses.map((x) => ({
        ...x, price: x.price.toString(), createdAt: x.createdAt.toISOString(),
      }))}
      liveSessions={liveSessions.map((x) => ({
        ...x, startsAt: x.startsAt.toISOString(),
      }))}
      auditLogs={auditLogs.map((x) => ({ ...x, createdAt: x.createdAt.toISOString() }))}
    />
    </>
  );
}

export const instant = false;
