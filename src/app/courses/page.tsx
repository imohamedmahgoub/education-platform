import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import { getEligibleCurriculumItems } from "@/lib/student-curriculum";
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
  // Changes with the student's year or track, so the filters start fresh
  let profileKey = "";
  let eligibleSubjectSlugs: string[] = [];
  // The student's curriculum names (some differ per grade), keyed by slug
  let curriculumNames = new Map<string, { ar: string; en: string }>();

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
    profileKey = [profile.stage, profile.grade, profile.system, profile.track].join("-");
    const items = getEligibleCurriculumItems(profile, await getCurriculum());
    eligibleSubjectSlugs = items.map((item) => item.slug);
    curriculumNames = new Map(items.map((item) => [item.slug, { ar: item.ar, en: item.en }]));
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

  const ratings = await prisma.courseReview.groupBy({
    by: ["courseId"],
    where: { isVisible: true, courseId: { in: courseRecords.map((c) => c.id) } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const ratingsById = new Map(ratings.map((r) => [r.courseId, r]));

  // Every subject, whether or not it has teachers or courses yet
  const subjectRecords = await prisma.subject.findMany({
    where: user.role === "STUDENT" ? { slug: { in: eligibleSubjectSlugs } } : {},
    select: {
      slug: true,
      nameAr: true,
      nameEn: true,
      icon: true,
      _count: {
        select: {
          teachers: {
            where: { applicationStatus: "APPROVED", user: { isActive: true } },
          },
        },
      },
    },
  });

  const subjects = subjectRecords
    .map((subject) => ({
      value: subject.slug,
      ar: curriculumNames.get(subject.slug)?.ar ?? subject.nameAr,
      en: curriculumNames.get(subject.slug)?.en ?? subject.nameEn,
      icon: subject.icon,
      teacherCount: subject._count.teachers,
    }))
    .sort((a, b) => a.ar.localeCompare(b.ar, "ar"));

  return (
    <CoursesContent
      key={profileKey}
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
        rating: ratingsById.get(course.id)?._avg.rating ?? 0,
        reviewCount: ratingsById.get(course.id)?._count._all ?? 0,
        isEnrolled:
          user.role === "STUDENT" && "enrollments" in course
            ? course.enrollments.length > 0
            : false,
      }))}
      subjects={subjects}
      viewerRole={user.role}
      enrollmentMode={COURSE_ENROLLMENT_MODE}
      studentStage={studentStage?.toLowerCase() ?? null}
      studentGrade={studentGrade === null ? null : String(studentGrade)}
      initialSearch={search}
    />
  );
}
