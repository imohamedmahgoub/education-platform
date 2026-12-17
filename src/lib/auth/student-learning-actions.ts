"use server";

import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

type SaveLessonProgressInput = {
  courseId: string;
  lessonId: string;
  positionSeconds: number;
  completed?: boolean;
};

export async function saveLessonProgressAction(input: SaveLessonProgressInput) {
  const user = await requireRole("STUDENT", "/");

  const { courseId, lessonId, completed = false } = input;
  const rawPosition = Number(input.positionSeconds);

  if (
    !courseId ||
    !lessonId ||
    !Number.isInteger(rawPosition) ||
    rawPosition < 0 ||
    rawPosition > 86400
  ) {
    throw new Error("Invalid lesson progress.");
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: user.id,
      courseId,
      course: {
        isPublished: true,
        teacher: {
          applicationStatus: "APPROVED",
          user: { isActive: true },
        },
      },
    },
    select: { id: true },
  });

  if (!enrollment) {
    throw new Error("Course enrollment required.");
  }

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, courseId },
    select: { id: true, durationSeconds: true },
  });

  if (!lesson) {
    throw new Error("Lesson not found.");
  }

  const positionSeconds = lesson.durationSeconds
    ? Math.min(rawPosition, lesson.durationSeconds)
    : rawPosition;

  await prisma.lessonProgress.upsert({
    where: {
      studentId_lessonId: {
        studentId: user.id,
        lessonId: lesson.id,
      },
    },
    create: {
      studentId: user.id,
      lessonId: lesson.id,
      positionSeconds,
      completedAt: completed ? new Date() : null,
      lastAccessedAt: new Date(),
    },
    update: {
      positionSeconds,
      lastAccessedAt: new Date(),
      ...(completed ? { completedAt: new Date() } : {}),
    },
  });

  return { success: true };
}
