import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import { getEligibleSubjectSlugs } from "@/lib/student-curriculum";
import CourseDetailsContent from "./course-details-content";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ enrollment?: string }>;
};

export default async function CourseDetailsPage({
  params,
  searchParams,
}: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?redirectTo=${encodeURIComponent(`/courses/${id}`)}`);
  }

  let studentProfile = null;

  if (user.role === "STUDENT") {
    studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
      select: {
        stage: true,
        grade: true,
        system: true,
        track: true,
      },
    });

    if (!studentProfile) redirect("/");
  }

  const eligibleSubjectSlugs = studentProfile
    ? getEligibleSubjectSlugs(studentProfile, await getCurriculum())
    : [];

  const course = await prisma.course.findFirst({
    where: {
      id,
      isPublished: true,
      teacher: {
        applicationStatus: "APPROVED",
        user: { isActive: true },
      },
      ...(studentProfile
        ? {
            stage: studentProfile.stage,
            grade: studentProfile.grade,
            subject: {
              slug: { in: eligibleSubjectSlugs },
            },
          }
        : {}),
    },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      stage: true,
      grade: true,
      createdAt: true,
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
          bio: true,
          avatarUrl: true,
          qualification: true,
          experienceYears: true,
          user: {
            select: { name: true },
          },
        },
      },
      _count: {
        select: {
          lessons: true,
        },
      },
      enrollments: {
        where: { studentId: user.id },
        select: { id: true },
        take: 1,
      },
    },
  });

  if (!course) notFound();

  const isEnrolled =
    user.role === "STUDENT" && course.enrollments.length > 0;

  const [reviews, reviewAggregate, existingReview] = await Promise.all([
    prisma.courseReview.findMany({
      where: { courseId: id, isVisible: true },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, rating: true, comment: true, createdAt: true, student: { select: { name: true } } },
    }),
    prisma.courseReview.aggregate({ where: { courseId: id, isVisible: true }, _avg: { rating: true }, _count: { _all: true } }),
    user.role === "STUDENT" && isEnrolled
      ? prisma.courseReview.findUnique({ where: { studentId_courseId: { studentId: user.id, courseId: id } }, select: { rating: true } })
      : Promise.resolve(null),
  ]);

  return (
    <CourseDetailsContent
      course={{
        id: course.id,
        title: course.title,
        description: course.description ?? "",
        price: course.price.toString(),
        stage: course.stage.toLowerCase(),
        grade: String(course.grade),
        subject: {
          slug: course.subject.slug,
          nameAr: course.subject.nameAr,
          nameEn: course.subject.nameEn,
          icon: course.subject.icon,
        },
        teacher: {
          name: course.teacher.user.name,
          bio: course.teacher.bio ?? "",
          avatarUrl: course.teacher.avatarUrl,
          qualification: course.teacher.qualification ?? "",
          experienceYears: course.teacher.experienceYears,
        },
        lessonCount: course._count.lessons,
        createdAt: course.createdAt.toISOString(),
      }}
      viewerRole={user.role}
      isEnrolled={isEnrolled}
      enrollmentStatus={query.enrollment ?? null}
      reviews={reviews.map((review) => ({ id: review.id, rating: review.rating, comment: review.comment, studentName: review.student.name, createdAt: review.createdAt.toISOString() }))}
      reviewAverage={reviewAggregate._avg.rating ?? 0}
      reviewCount={reviewAggregate._count._all}
      existingRating={existingReview?.rating ?? null}
    />
  );
}
