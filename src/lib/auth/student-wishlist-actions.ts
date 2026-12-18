"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import { getEligibleSubjectSlugs } from "@/lib/student-curriculum";

export async function toggleSavedCourseAction(data: FormData) {
  const courseId = String(data.get("courseId") ?? "").trim();
  const returnTo = String(data.get("returnTo") ?? "/courses");
  const safeReturnTo = returnTo.startsWith("/courses") || returnTo === "/saved-courses"
    ? returnTo
    : "/courses";

  if (!courseId) throw new Error("Course ID is required.");

  const user = await requireRole(
    "STUDENT",
    "/",
    `/login?redirectTo=${encodeURIComponent(safeReturnTo)}`,
  );

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    select: { stage: true, grade: true, system: true, track: true },
  });

  if (!profile) redirect("/");

  const eligibleSubjects = getEligibleSubjectSlugs(profile, await getCurriculum());
  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      isPublished: true,
      stage: profile.stage,
      grade: profile.grade,
      subject: { slug: { in: eligibleSubjects } },
      teacher: {
        applicationStatus: "APPROVED",
        user: { isActive: true },
      },
    },
    select: { id: true },
  });

  if (!course) throw new Error("This course is not available for your academic profile.");

  const existing = await prisma.savedCourse.findUnique({
    where: { studentId_courseId: { studentId: user.id, courseId } },
    select: { id: true },
  });

  if (existing) {
    await prisma.savedCourse.delete({ where: { id: existing.id } });
  } else {
    await prisma.savedCourse.create({
      data: { studentId: user.id, courseId },
    });
  }

  revalidatePath("/courses");
  revalidatePath("/saved-courses");
  revalidatePath("/student");
}
