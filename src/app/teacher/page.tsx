import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import TeacherDashboardContent from "./teacher-dashboard-content";

export const instant = false;

export const metadata: Metadata = {
  title: "Teacher Dashboard | EduHub",
};

export default async function TeacherDashboardPage() {
  const user = await requireRole("TEACHER", "/");

  if (user.teacherProfile?.applicationStatus !== "APPROVED") {
    redirect("/teacher/pending");
  }

  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      bio: true,
      avatarUrl: true,
      qualification: true,
      experienceYears: true,
      applicationStatus: true,
      subjects: {
        orderBy: { nameEn: "asc" },
        select: { id: true, nameAr: true, nameEn: true },
      },
    },
  });

  if (!profile || profile.applicationStatus !== "APPROVED") {
    redirect("/teacher/pending");
  }

  const now = new Date();

  const [
    totalCourses,
    publishedCourses,
    totalLessons,
    totalEnrollments,
    upcomingSessionsCount,
    liveSessionsCount,
    recentCourses,
    upcomingSessions,
    recentEnrollments,
  ] = await Promise.all([
    prisma.course.count({
      where: { teacherId: profile.id },
    }),
    prisma.course.count({
      where: { teacherId: profile.id, isPublished: true },
    }),
    prisma.lesson.count({
      where: { course: { teacherId: profile.id } },
    }),
    prisma.enrollment.count({
      where: { course: { teacherId: profile.id } },
    }),
    prisma.liveSession.count({
      where: {
        course: { teacherId: profile.id },
        status: "SCHEDULED",
        startsAt: { gte: now },
      },
    }),
    prisma.liveSession.count({
      where: {
        course: { teacherId: profile.id },
        status: "LIVE",
      },
    }),
    prisma.course.findMany({
      where: { teacherId: profile.id },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        stage: true,
        grade: true,
        subjectId: true,
        isPublished: true,
        updatedAt: true,
        lessons: {
          orderBy: { position: "asc" },
          select: {
            id: true,
            title: true,
            videoUrl: true,
            durationSeconds: true,
            position: true,
          },
        },
        subject: {
          select: { nameAr: true, nameEn: true, icon: true },
        },
        _count: {
          select: { lessons: true, enrollments: true },
        },
      },
    }),
    prisma.liveSession.findMany({
      where: { course: { teacherId: profile.id } },
      orderBy: { startsAt: "asc" },
      select: {
        id: true,
        courseId: true,
        title: true,
        startsAt: true,
        durationMinutes: true,
        status: true,
        meetingUrl: true,
        recordingUrl: true,
        course: { select: { title: true } },
      },
    }),
    prisma.enrollment.findMany({
      where: { course: { teacherId: profile.id } },
      orderBy: { enrolledAt: "desc" },
      select: {
        id: true,
        enrolledAt: true,
        student: { select: { name: true } },
        course: { select: { title: true } },
      },
    }),
  ]);

  return (
    <>
    <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-4 sm:px-6">
      <Link href="/notifications" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700">🔔 Notifications / الإشعارات</Link>
    </div>
    <TeacherDashboardContent
      name={user.name}
      email={user.email}
      profile={{
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        qualification: profile.qualification,
        experienceYears: profile.experienceYears,
      }}
      stats={{
        totalCourses,
        publishedCourses,
        totalLessons,
        totalEnrollments,
        upcomingSessions: upcomingSessionsCount,
        liveSessions: liveSessionsCount,
      }}
      subjects={profile.subjects}
      courses={recentCourses.map((course) => ({
        id: course.id,
        title: course.title,
        description: course.description ?? "",
        price: course.price.toString(),
        stage: course.stage,
        grade: course.grade,
        subjectId: course.subjectId,
        lessonsList: course.lessons,
        isPublished: course.isPublished,
        updatedAt: course.updatedAt.toISOString(),
        subjectAr: course.subject.nameAr,
        subjectEn: course.subject.nameEn,
        subjectIcon: course.subject.icon,
        lessons: course._count.lessons,
        students: course._count.enrollments,
      }))}
      sessions={upcomingSessions.map((session) => ({
        id: session.id,
        courseId: session.courseId,
        title: session.title,
        startsAt: session.startsAt.toISOString(),
        durationMinutes: session.durationMinutes,
        status: session.status,
        meetingUrl: session.meetingUrl,
        recordingUrl: session.recordingUrl,
        courseTitle: session.course.title,
      }))}
      enrollments={recentEnrollments.map((enrollment) => ({
        id: enrollment.id,
        studentName: enrollment.student.name,
        courseTitle: enrollment.course.title,
        enrolledAt: enrollment.enrolledAt.toISOString(),
      }))}
    />
    </>
  );
}
