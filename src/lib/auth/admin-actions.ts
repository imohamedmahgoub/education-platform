"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "./guards";


async function logAdminAction(
  actor: { id: string; name: string; email: string | null },
  action: string,
  entityType: string,
  entityId: string | null,
  description: string
) {
  await prisma.adminAuditLog.create({
    data: {
      actorId: actor.id,
      actorName: actor.name,
      actorEmail: actor.email,
      action,
      entityType,
      entityId,
      description,
    },
  });
}

function value(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}

function required(data: FormData, key: string) {
  const result = value(data, key);
  if (!result) throw new Error(`Missing ${key}`);
  return result;
}

export async function updateTeacherApplicationAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const profileId = required(data, "profileId");
  const status = required(data, "status");

  if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
    throw new Error("Invalid application status");
  }

  await prisma.teacherProfile.update({
    where: { id: profileId },
    data: { applicationStatus: status as "APPROVED" | "REJECTED" | "PENDING" },
  });

  revalidatePath("/admin");
  await logAdminAction(admin, "TEACHER_APPLICATION_UPDATED", "TEACHER", profileId, `Teacher application status changed to ${status}`);
  revalidatePath("/teacher/pending");
  revalidatePath("/");
  revalidatePath("/subjects");
  redirect("/admin?tab=teachers");
}

export async function saveSubjectAction(data: FormData) {
  const admin = await requireRole("ADMIN");

  const id = value(data, "id");
  const slug = required(data, "slug").toLowerCase();
  const nameAr = required(data, "nameAr");
  const nameEn = required(data, "nameEn");
  const icon = value(data, "icon") || "📚";
  const descriptionAr = value(data, "descriptionAr");
  const descriptionEn = value(data, "descriptionEn");

  const payload = { slug, nameAr, nameEn, icon, descriptionAr, descriptionEn };

  if (id) {
    await prisma.subject.update({ where: { id }, data: payload });
  } else {
    await prisma.subject.create({ data: payload });
  }

  revalidatePath("/admin");
  await logAdminAction(admin, id ? "SUBJECT_UPDATED" : "SUBJECT_CREATED", "SUBJECT", id || null, `Subject ${nameEn} saved`);
  revalidatePath("/subjects");
  revalidatePath("/");
  redirect("/admin?tab=subjects");
}

export async function deleteSubjectAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const id = required(data, "id");

  const [courses, teachers] = await Promise.all([
    prisma.course.count({ where: { subjectId: id } }),
    prisma.subject.findUnique({
      where: { id },
      select: { _count: { select: { teachers: true } } },
    }),
  ]);

  if (courses || teachers?._count.teachers) {
    throw new Error("Cannot delete a subject linked to courses or teachers.");
  }

  await prisma.subject.delete({ where: { id } });
  await logAdminAction(admin, "SUBJECT_DELETED", "SUBJECT", id, "Subject deleted");
  revalidatePath("/admin");
  revalidatePath("/subjects");
  redirect("/admin?tab=subjects");
}

export async function saveCourseAction(data: FormData) {
  const admin = await requireRole("ADMIN");

  const id = value(data, "id");
  const title = required(data, "title");
  const description = value(data, "description");
  const price = Number(value(data, "price") || 0);
  const stage = required(data, "stage");
  const grade = Number(required(data, "grade"));
  const teacherId = required(data, "teacherId");
  const subjectId = required(data, "subjectId");
  const isPublished = value(data, "isPublished") === "true";

  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(grade) || grade < 1 || grade > 3) {
    throw new Error("Invalid course price or grade.");
  }
  if (!["PREPARATORY", "SECONDARY"].includes(stage)) {
    throw new Error("Invalid course stage.");
  }

  const teacher = await prisma.teacherProfile.findFirst({
    where: { id: teacherId, applicationStatus: "APPROVED" },
    select: { id: true },
  });
  if (!teacher) throw new Error("Course teacher must be approved.");

  const payload = {
    title,
    description: description || null,
    price,
    stage: stage as "PREPARATORY" | "SECONDARY",
    grade,
    teacherId,
    subjectId,
    isPublished,
  };

  if (id) {
    await prisma.course.update({ where: { id }, data: payload });
  } else {
    await prisma.course.create({ data: payload });
  }

  revalidatePath("/admin");
  await logAdminAction(admin, id ? "COURSE_UPDATED" : "COURSE_CREATED", "COURSE", id || null, `Course ${title} saved`);
  revalidatePath("/courses");
  revalidatePath("/");
  redirect("/admin?tab=courses");
}

export async function toggleCoursePublicationAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const courseId = required(data, "id");
  const isPublishedValue = value(data, "isPublished");

  if (!["true", "false"].includes(isPublishedValue)) {
    throw new Error("Invalid publication status.");
  }

  const isPublished = isPublishedValue === "true";

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, title: true },
  });

  if (!course) {
    throw new Error("Course not found.");
  }

  await prisma.course.update({
    where: { id: courseId },
    data: { isPublished },
  });

  await logAdminAction(
    admin,
    isPublished ? "COURSE_PUBLISHED" : "COURSE_UNPUBLISHED",
    "COURSE",
    courseId,
    `Course ${course.title} ${isPublished ? "published" : "unpublished"}`,
  );

  revalidatePath("/admin");
  revalidatePath("/courses");
  revalidatePath(`/courses/${courseId}`);
  revalidatePath("/");
  redirect("/admin?tab=courses");
}

export async function deleteCourseAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const courseId = required(data, "id");
  await prisma.course.delete({ where: { id: courseId } });
  await logAdminAction(admin, "COURSE_DELETED", "COURSE", courseId, "Course deleted");
  revalidatePath("/admin");
  revalidatePath("/courses");
  redirect("/admin?tab=courses");
}

export async function saveLiveSessionAction(data: FormData) {
  const admin = await requireRole("ADMIN");

  const id = value(data, "id");
  const courseId = required(data, "courseId");
  const title = required(data, "title");
  const startsAt = new Date(required(data, "startsAt"));
  const durationMinutes = Number(required(data, "durationMinutes"));
  const meetingUrl = value(data, "meetingUrl");
  const recordingUrl = value(data, "recordingUrl");

  if (Number.isNaN(startsAt.getTime()) || !Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440) {
    throw new Error("Invalid session date or duration.");
  }

  const payload = {
    courseId,
    title,
    startsAt,
    durationMinutes,
    meetingUrl: meetingUrl || null,
    recordingUrl: recordingUrl || null,
  };

  if (id) {
    await prisma.liveSession.update({ where: { id }, data: payload });
  } else {
    await prisma.liveSession.create({ data: payload });
  }

  revalidatePath("/admin");
  await logAdminAction(admin, id ? "LIVE_SESSION_UPDATED" : "LIVE_SESSION_CREATED", "LIVE_SESSION", id || null, `Live session ${title} saved`);
  revalidatePath("/");
  redirect("/admin?tab=sessions");
}

export async function updateLiveSessionStatusAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const id = required(data, "id");
  const status = required(data, "status");

  if (!["SCHEDULED", "LIVE", "ENDED", "CANCELLED"].includes(status)) {
    throw new Error("Invalid live session status.");
  }

  await prisma.liveSession.update({
    where: { id },
    data: { status: status as "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED" },
  });
  await logAdminAction(admin, "LIVE_SESSION_STATUS_UPDATED", "LIVE_SESSION", id, `Live session status changed to ${status}`);

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?tab=sessions");
}

export async function deleteLiveSessionAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const sessionId = required(data, "id");
  await prisma.liveSession.delete({ where: { id: sessionId } });
  await logAdminAction(admin, "LIVE_SESSION_DELETED", "LIVE_SESSION", sessionId, "Live session deleted");
  revalidatePath("/admin");
  redirect("/admin?tab=sessions");
}


export async function deleteStudentAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const id = required(data, "id");

  const student = await prisma.user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });

  if (!student || student.role !== "STUDENT") {
    throw new Error("Student account not found.");
  }

  // Related StudentProfile, Enrollment and Session records are removed
  // through the existing database cascade relations.
  await prisma.user.delete({
    where: { id },
  });
  await logAdminAction(admin, "STUDENT_DELETED", "USER", id, `Student account ${id} permanently deleted`);

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/student");
  redirect("/admin?tab=users");
}


export async function updateUserActiveStatusAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const id = required(data, "id");
  const active = required(data, "isActive") === "true";

  if (id === admin.id) {
    throw new Error("You cannot deactivate your own account.");
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, role: true, isActive: true },
  });

  if (!target || target.role === "ADMIN") {
    throw new Error("This account cannot be changed.");
  }

  await prisma.user.update({
    where: { id },
    data: { isActive: active },
  });

  if (!active) {
    await prisma.session.deleteMany({ where: { userId: id } });
  }

  await logAdminAction(
    admin,
    active ? "USER_ACTIVATED" : "USER_DEACTIVATED",
    "USER",
    id,
    `${target.role} account ${target.name} ${active ? "activated" : "deactivated"}`
  );

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?tab=users");
}
