"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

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
    select: { id: true },
  });
  if (!enrollment) return { error: "not_enrolled" };

  await prisma.courseReview.upsert({
    where: { studentId_courseId: { studentId: user.id, courseId } },
    create: {
      studentId: user.id,
      courseId,
      enrollmentId: enrollment.id,
      rating,
      comment: comment || null,
    },
    update: { rating, comment: comment || null, isVisible: true },
  });
  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/teacher/reviews");
  return { success: true };
}
