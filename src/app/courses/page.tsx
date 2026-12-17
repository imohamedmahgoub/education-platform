import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import { COURSE_ENROLLMENT_MODE } from "@/lib/courses/config";
import CoursesContent from "./courses-content";

export const instant = false;

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const { search = "" } = await searchParams;
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirectTo=%2Fcourses");
  }

  let studentStage: "PREPARATORY" | "SECONDARY" | null = null;
  let studentGrade: number | null = null;
  let eligibleSubjectSlugs: string[] = [];

  if (user.role === "STUDENT") {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
      select: {
        stage: true,
        grade: true,
        system: true,
        track: true,
      },
    });

    if (!profile) {
      redirect("/");
    }

    studentStage = profile.stage;
    studentGrade = profile.grade;

    const effectiveTrack =
      profile.track ??
      (profile.stage === "SECONDARY" && profile.grade >= 2
        ? profile.system === "BACCALAUREATE"
          ? "MEDICINE"
          : "SCIENCE"
        : null);

    const curriculum = await getCurriculum();

    eligibleSubjectSlugs = curriculum
      .filter((item) => {
        const matchesStage = item.stage === profile.stage.toLowerCase();
        const matchesGrade = item.grade === String(profile.grade);
        const matchesSystem =
          item.system === "all" ||
          item.system === profile.system.toLowerCase();
        const matchesTrack =
          item.track === "all" ||
          (effectiveTrack !== null &&
            item.track === effectiveTrack.toLowerCase());

        return matchesStage && matchesGrade && matchesSystem && matchesTrack;
      })
      .map((item) => item.slug);
  }

  const courseRecords = await prisma.course.findMany({
    where: {
      isPublished: true,
      teacher: {
        applicationStatus: "APPROVED",
        user: { isActive: true },
      },
      ...(studentStage && studentGrade !== null
        ? {
            stage: studentStage,
            grade: studentGrade,
            subject: {
              slug: { in: eligibleSubjectSlugs },
            },
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      stage: true,
      grade: true,
      subject: {
        select: {
          slug: true,
          nameAr: true,
          nameEn: true,
          icon: true,
        },
      },
      teacher: {
        select: {
          user: {
            select: { name: true },
          },
        },
      },
      _count: {
        select: { lessons: true },
      },
      ...(user.role === "STUDENT"
        ? {
            enrollments: {
              where: { studentId: user.id },
              select: { id: true },
              take: 1,
            },
          }
        : {}),
    },
  });

  const subjectsBySlug = new Map(
    courseRecords.map((course) => [
      course.subject.slug,
      {
        value: course.subject.slug,
        ar: course.subject.nameAr,
        en: course.subject.nameEn,
      },
    ]),
  );

  return (
    <CoursesContent
      courses={courseRecords.map((course) => ({
        id: course.id,
        title: { ar: course.title, en: course.title },
        description: course.description ?? "",
        price: course.price.toString(),
        stage: course.stage.toLowerCase(),
        grade: String(course.grade),
        subject: course.subject.slug,
        subjectName: {
          ar: course.subject.nameAr,
          en: course.subject.nameEn,
        },
        subjectIcon: course.subject.icon,
        teacherName: course.teacher.user.name,
        lessonCount: course._count.lessons,
        isEnrolled:
          user.role === "STUDENT" && "enrollments" in course
            ? course.enrollments.length > 0
            : false,
      }))}
      subjects={Array.from(subjectsBySlug.values()).sort((a, b) =>
        a.ar.localeCompare(b.ar, "ar"),
      )}
      viewerRole={user.role}
      enrollmentMode={COURSE_ENROLLMENT_MODE}
      studentStage={studentStage?.toLowerCase() ?? null}
      studentGrade={studentGrade === null ? null : String(studentGrade)}
      initialSearch={search}
    />
  );
}
