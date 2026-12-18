"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import { COURSE_ENROLLMENT_MODE } from "@/lib/courses/config";
import { createNotifications } from "@/lib/notifications";

function read(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}

function isPrismaError(
  error: unknown,
  code: string,
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export async function enrollInCourseAction(data: FormData) {
  const courseId = read(data, "courseId");

  if (!courseId) {
    throw new Error("Course ID is required.");
  }

  const user = await requireRole(
    "STUDENT",
    "/",
    `/login?redirectTo=${encodeURIComponent(`/courses/${courseId}`)}`,
  );

  const student = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    select: {
      stage: true,
      grade: true,
      system: true,
      track: true,
    },
  });

  if (!student) {
    redirect("/");
  }

  const effectiveTrack =
    student.track ??
    (student.stage === "SECONDARY" && student.grade >= 2
      ? student.system === "BACCALAUREATE"
        ? "MEDICINE"
        : "SCIENCE"
      : null);

  const curriculum = await getCurriculum();

  const eligibleSubjectSlugs = curriculum
    .filter((item) => {
      const matchesStage = item.stage === student.stage.toLowerCase();
      const matchesGrade = item.grade === String(student.grade);
      const matchesSystem =
        item.system === "all" ||
        item.system === student.system.toLowerCase();
      const matchesTrack =
        item.track === "all" ||
        (effectiveTrack !== null &&
          item.track === effectiveTrack.toLowerCase());

      return matchesStage && matchesGrade && matchesSystem && matchesTrack;
    })
    .map((item) => item.slug);

  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      isPublished: true,
      stage: student.stage,
      grade: student.grade,
      subject: {
        slug: { in: eligibleSubjectSlugs },
      },
      teacher: {
        applicationStatus: "APPROVED",
        user: { isActive: true },
      },
    },
    select: { id: true, title: true, teacher: { select: { userId: true } } },
  });

  if (!course) {
    throw new Error("This course is not available for your academic profile.");
  }

  if (COURSE_ENROLLMENT_MODE === "PAID") {
    throw new Error("Payment checkout is not configured yet.");
  }

  let alreadyEnrolled = false;

  try {
    await prisma.enrollment.create({
      data: {
        studentId: user.id,
        courseId: course.id,
      },
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      alreadyEnrolled = true;
    } else {
      throw error;
    }
  }

  if (!alreadyEnrolled) {
    await createNotifications([
      {
        userId: user.id,
        type: "ENROLLMENT",
        titleAr: "تم تسجيلك في كورس جديد",
        titleEn: "You joined a new course",
        bodyAr: `تم تسجيلك بنجاح في كورس "${course.title}".`,
        bodyEn: `You have successfully enrolled in "${course.title}".`,
        link: `/learn/${course.id}`,
      },
      {
        userId: course.teacher.userId,
        type: "ENROLLMENT",
        titleAr: "طالب جديد انضم إلى كورسك",
        titleEn: "A new student joined your course",
        bodyAr: `قام طالب بالتسجيل في كورس "${course.title}".`,
        bodyEn: `A student has enrolled in "${course.title}".`,
        link: "/teacher#students",
      },
    ]);
  }

  revalidatePath("/student");
  revalidatePath("/courses");
  revalidatePath(`/courses/${courseId}`);

  redirect(
    `/courses/${courseId}?enrollment=${
      alreadyEnrolled ? "already" : "success"
    }`,
  );
}
