"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { createNotifications } from "@/lib/notifications";

export async function submitCourseReviewAction(input: {
  courseId: string;
  rating: number;
  comment: string;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") return { error: "unauthorized" };
  const courseId = input.courseId?.trim();
  const rating = Number(input.rating);
  const comment = String(input.comment ?? "").trim().slice(0, 1500);
  if (!courseId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "invalid" };
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: user.id,
      courseId,
      course: {
        isPublished: true,
        teacher: { applicationStatus: "APPROVED", user: { isActive: true } },
      },
    },
    select: {
      id: true,
      course: { select: { title: true, teacher: { select: { userId: true } } } },
    },
  });
  if (!enrollment) return { error: "not_enrolled" };

  const previous = await prisma.courseReview.findUnique({
    where: { studentId_courseId: { studentId: user.id, courseId } },
    select: { id: true },
  });

  await prisma.courseReview.upsert({
    where: { studentId_courseId: { studentId: user.id, courseId } },
    create: {
      studentId: user.id,
      courseId,
      enrollmentId: enrollment.id,
      rating,
      comment: comment || null,
    },
    update: { rating, comment: comment || null },
  });
  if (!previous) {
    const { title, teacher } = enrollment.course;
    await createNotifications([{
      userId: teacher.userId,
      type: "COURSE_REVIEW",
      titleAr: "تقييم جديد لكورسك",
      titleEn: "New course rating",
      bodyAr: `طالب قيّم كورس "${title}" بـ ${rating} من 5.`,
      bodyEn: `A student rated "${title}" ${rating} out of 5.`,
      link: "/teacher/reviews",
    }]);
  }
  revalidatePath("/courses");
  revalidatePath("/notifications");
  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/teacher/reviews");
  return { success: true };
}
