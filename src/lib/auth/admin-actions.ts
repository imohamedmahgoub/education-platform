"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "./guards";
import { createNotifications } from "@/lib/notifications";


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

  const profile = await prisma.teacherProfile.findUnique({
    where: { id: profileId },
    select: { id: true, userId: true, user: { select: { isActive: true } } },
  });
  if (!profile) throw new Error("Teacher application not found.");
  if (status === "APPROVED" && !profile.user.isActive) {
    throw new Error("Activate the teacher account before approving the application.");
  }

  await prisma.teacherProfile.update({
    where: { id: profileId },
    data: { applicationStatus: status as "APPROVED" | "REJECTED" | "PENDING" },
  });

  if (status === "APPROVED" || status === "REJECTED") {
    await createNotifications([{
      userId: profile.userId,
      type: "TEACHER_APPLICATION",
      titleAr: status === "APPROVED" ? "تم قبول طلب انضمامك" : "تم تحديث طلب انضمامك",
      titleEn: status === "APPROVED" ? "Your teacher application was approved" : "Your teacher application was declined",
      bodyAr: status === "APPROVED" ? "مبروك! تم اعتماد حسابك كمدرس ويمكنك الآن إدارة الكورسات." : "تم رفض طلب انضمامك كمدرس. يمكنك التواصل مع إدارة المنصة لمزيد من التفاصيل.",
      bodyEn: status === "APPROVED" ? "Congratulations! Your teacher account is approved and you can now manage your courses." : "Your teacher application was declined. Please contact the platform team for more information.",
      link: status === "APPROVED" ? "/teacher" : "/teacher/pending",
    }]);
  }

  revalidatePath("/admin");
  await logAdminAction(admin, "TEACHER_APPLICATION_UPDATED", "TEACHER", profileId, `Teacher application status changed to ${status}`);
  revalidatePath("/teacher/pending");
  revalidatePath("/teachers");
  revalidatePath("/courses");
  revalidatePath("/courses/[id]", "page");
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
  revalidatePath("/courses");
  revalidatePath("/student");
  revalidatePath("/");
  redirect("/admin?tab=subjects");
}

export async function deleteSubjectAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const id = required(data, "id");

  const [courses, subject] = await Promise.all([
    prisma.course.count({ where: { subjectId: id } }),
    prisma.subject.findUnique({
      where: { id },
      select: { _count: { select: { teachers: true, curriculum: true } } },
    }),
  ]);

  if (!subject) throw new Error("Subject not found.");

  if (courses || subject._count.teachers || subject._count.curriculum) {
    throw new Error("Cannot delete a subject linked to courses, teachers, or curriculum entries.");
  }

  await prisma.subject.delete({ where: { id } });
  await logAdminAction(admin, "SUBJECT_DELETED", "SUBJECT", id, "Subject deleted");
  revalidatePath("/admin");
  revalidatePath("/subjects");
  revalidatePath("/courses");
  revalidatePath("/student");
  revalidatePath("/");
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
  const publicationValue = value(data, "isPublished");
  if (!["true", "false"].includes(publicationValue)) {
    throw new Error("Invalid publication status.");
  }
  const isPublished = publicationValue === "true";

  if (!Number.isFinite(price) || price < 0 || !Number.isInteger(grade) || grade < 1 || grade > 3) {
    throw new Error("Invalid course price or grade.");
  }
  if (!["PREPARATORY", "SECONDARY"].includes(stage)) {
    throw new Error("Invalid course stage.");
  }

  const teacher = await prisma.teacherProfile.findFirst({
    where: {
      id: teacherId,
      applicationStatus: "APPROVED",
      user: { isActive: true },
    },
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
  revalidatePath("/courses/[id]", "page");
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
    select: {
      id: true,
      title: true,
      teacher: {
        select: {
          applicationStatus: true,
          user: { select: { isActive: true } },
        },
      },
    },
  });

  if (!course) {
    throw new Error("Course not found.");
  }
  if (isPublished && (course.teacher.applicationStatus !== "APPROVED" || !course.teacher.user.isActive)) {
    throw new Error("Only courses from active, approved teachers can be published.");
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
  revalidatePath("/courses/[id]", "page");
  revalidatePath("/");
  revalidatePath("/student");
  revalidatePath("/teacher");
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
  revalidatePath("/teacher");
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
  revalidatePath("/teacher");
  redirect("/admin?tab=sessions");
}

export async function deleteLiveSessionAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const sessionId = required(data, "id");
  await prisma.liveSession.delete({ where: { id: sessionId } });
  await logAdminAction(admin, "LIVE_SESSION_DELETED", "LIVE_SESSION", sessionId, "Live session deleted");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/teacher");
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
  const activeValue = required(data, "isActive");
  if (!["true", "false"].includes(activeValue)) {
    throw new Error("Invalid account status.");
  }
  const active = activeValue === "true";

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
  revalidatePath("/student");
  if (target.role === "TEACHER") {
    revalidatePath("/teacher");
    revalidatePath("/teachers");
    revalidatePath("/courses");
    revalidatePath("/courses/[id]", "page");
  }
  redirect("/admin?tab=users");
}


const curriculumStages = ["PREPARATORY", "SECONDARY"] as const;
const curriculumSystems = ["ALL", "GENERAL", "BACCALAUREATE"] as const;
const curriculumTracks = ["ALL", "SCIENCE", "MATH", "LITERATURE", "MEDICINE", "ENGINEERING", "BUSINESS", "ARTS"] as const;
const curriculumCategories = ["MAIN", "PASS", "ACTIVITY"] as const;

export async function saveCurriculumEntryAction(id: string | null, data: FormData) {
  const admin = await requireRole("ADMIN");

  const entryId = id?.trim() ?? "";
  const subjectId = required(data, "subjectId");
  const stage = required(data, "stage");
  const grade = Number(required(data, "grade"));
  const system = required(data, "system");
  const tracks = [...new Set(data.getAll("tracks").map(x => String(x).trim()).filter(Boolean))];
  const nameAr = value(data, "nameAr");
  const nameEn = value(data, "nameEn");

  if (!(curriculumStages as readonly string[]).includes(stage)) {
    throw new Error("Invalid curriculum stage.");
  }
  if (!Number.isInteger(grade) || grade < 1 || grade > 3) {
    throw new Error("Invalid curriculum grade.");
  }
  if (!(curriculumSystems as readonly string[]).includes(system)) {
    throw new Error("Invalid education system.");
  }
  if (tracks.length === 0 || tracks.some(track => !(curriculumTracks as readonly string[]).includes(track))) {
    throw new Error("Select at least one valid curriculum track.");
  }
  if (tracks.includes("ALL") && tracks.length > 1) {
    throw new Error("ALL tracks cannot be combined with specific tracks.");
  }
  const subject = await prisma.subject.findUnique({
    where: { id: subjectId },
    select: { id: true, nameAr: true, nameEn: true },
  });
  if (!subject) throw new Error("Subject not found.");

  const anchor = entryId
    ? await prisma.curriculumEntry.findUnique({ where: { id: entryId } })
    : null;

  if (entryId && !anchor) {
    throw new Error("Curriculum entry not found.");
  }

  if (stage === "PREPARATORY" || (stage === "SECONDARY" && grade === 1)) {
    if (system !== "ALL" || tracks.length !== 1 || tracks[0] !== "ALL") {
      throw new Error("This curriculum grade must use ALL systems and tracks.");
    }
  } else if (system === "ALL") {
    const isExistingLegacyEntry =
      !!anchor &&
      anchor.stage === "SECONDARY" &&
      anchor.grade === grade &&
      anchor.system === "ALL";

    if (
      !isExistingLegacyEntry ||
      tracks.length !== 1 ||
      tracks[0] !== "ALL"
    ) {
      throw new Error("This secondary grade requires a specific education system.");
    }
  } else {
    const allowedTracks = system === "GENERAL"
      ? ["SCIENCE", "MATH", "LITERATURE"]
      : ["MEDICINE", "ENGINEERING", "BUSINESS", "ARTS"];

    if (tracks.some(track => !allowedTracks.includes(track))) {
      throw new Error("Selected tracks do not belong to the chosen education system.");
    }
  }

  const oldGroup = anchor
    ? await prisma.curriculumEntry.findMany({
        where: {
          subjectId: anchor.subjectId,
          stage: anchor.stage,
          grade: anchor.grade,
          system: anchor.system,
          category: anchor.category,
          position: anchor.position,
          nameAr: anchor.nameAr,
          nameEn: anchor.nameEn,
        },
        select: { id: true, track: true },
      })
    : [];

  const oldIds = oldGroup.map(entry => entry.id);

  const passSlugsByGrade: Record<string, string[]> = {
    "SECONDARY-1": ["religion", "second-language", "programming"],
    "SECONDARY-2-GENERAL": ["religion", "second-language", "national-education"],
    "SECONDARY-2-BACCALAUREATE": ["financial-culture", "pe"],
    "SECONDARY-3-GENERAL": ["religion", "second-language", "national-education"],
  };
  const passKey = stage === "SECONDARY"
    ? `${stage}-${grade}${grade === 1 ? "" : `-${system}`}`
    : "";
  const category = anchor?.category ??
    (passSlugsByGrade[passKey]?.includes(
      (await prisma.subject.findUnique({ where: { id: subjectId }, select: { slug: true } }))?.slug ?? ""
    ) ? "PASS" : "MAIN");

  let position = anchor?.position;
  if (position === undefined) {
    const positionScopeTracks = tracks.includes("ALL") ? ["ALL"] : [...tracks, "ALL"];
    const lastEntry = await prisma.curriculumEntry.findFirst({
      where: {
        stage: stage as (typeof curriculumStages)[number],
        grade,
        system: system as (typeof curriculumSystems)[number],
        category,
        track: { in: positionScopeTracks as (typeof curriculumTracks)[number][] },
      },
      orderBy: { position: "desc" },
      select: { position: true },
    });
    position = (lastEntry?.position ?? -1) + 1;
  }

  const payload = {
    subjectId,
    stage: stage as (typeof curriculumStages)[number],
    grade,
    system: system as (typeof curriculumSystems)[number],
    category: category as (typeof curriculumCategories)[number],
    position,
    nameAr: nameAr || null,
    nameEn: nameEn || null,
  };

  await prisma.$transaction(async tx => {
    for (const track of tracks) {
      const duplicate = await tx.curriculumEntry.findFirst({
        where: {
          subjectId,
          stage: payload.stage,
          grade,
          system: payload.system,
          track: track as (typeof curriculumTracks)[number],
          ...(oldIds.length ? { id: { notIn: oldIds } } : {}),
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new Error("This subject already exists in the selected curriculum combination.");
      }
    }

    const oldByTrack = new Map(oldGroup.map(entry => [entry.track, entry.id]));

    for (const track of tracks) {
      const existingId = oldByTrack.get(track as (typeof curriculumTracks)[number]);
      const trackPayload = {
        ...payload,
        track: track as (typeof curriculumTracks)[number],
      };

      if (existingId) {
        await tx.curriculumEntry.update({
          where: { id: existingId },
          data: trackPayload,
        });
      } else {
        await tx.curriculumEntry.create({ data: trackPayload });
      }
    }

    const removedIds = oldGroup
      .filter(entry => !tracks.includes(entry.track))
      .map(entry => entry.id);

    if (removedIds.length) {
      await tx.curriculumEntry.deleteMany({
        where: { id: { in: removedIds } },
      });
    }
  });

  await logAdminAction(
    admin,
    entryId ? "CURRICULUM_ENTRY_UPDATED" : "CURRICULUM_ENTRY_CREATED",
    "CURRICULUM_ENTRY",
    entryId || null,
    `${entryId ? "Updated" : "Created"} curriculum entry for ${subject.nameEn} (${stage}, grade ${grade}, ${system}, tracks: ${tracks.join(", ")})`
  );

  revalidatePath("/admin");
  revalidatePath("/subjects");
  revalidatePath("/");
  revalidatePath("/courses");
  revalidatePath("/student");
  redirect("/admin?tab=curriculum");
}

export async function deleteCurriculumEntryAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const id = required(data, "id");

  const entry = await prisma.curriculumEntry.findUnique({
    where: { id },
    include: { subject: { select: { nameAr: true, nameEn: true } } },
  });

  if (!entry) throw new Error("Curriculum entry not found.");

  const group = await prisma.curriculumEntry.findMany({
    where: {
      subjectId: entry.subjectId,
      stage: entry.stage,
      grade: entry.grade,
      system: entry.system,
      category: entry.category,
      position: entry.position,
      nameAr: entry.nameAr,
      nameEn: entry.nameEn,
    },
    select: { id: true, track: true },
  });

  await prisma.curriculumEntry.deleteMany({
    where: { id: { in: group.map(item => item.id) } },
  });

  await logAdminAction(
    admin,
    "CURRICULUM_ENTRY_DELETED",
    "CURRICULUM_ENTRY",
    id,
    `Deleted curriculum entry for ${entry.subject.nameEn} (${entry.stage}, grade ${entry.grade}, ${entry.system}, tracks: ${group.map(item => item.track).join(", ")})`
  );

  revalidatePath("/admin");
  revalidatePath("/subjects");
  revalidatePath("/");
  revalidatePath("/courses");
  revalidatePath("/student");
  redirect("/admin?tab=curriculum");
}

export async function markPasswordResetRequestReviewedAction(data: FormData) {
  const admin = await requireRole("ADMIN");
  const requestId = required(data, "requestId");

  const request = await prisma.passwordResetRequest.findUnique({
    where: { id: requestId },
    select: { id: true, status: true, user: { select: { name: true, email: true } } },
  });

  if (!request) throw new Error("Password reset request not found.");

  if (request.status === "PENDING") {
    await prisma.passwordResetRequest.update({
      where: { id: request.id },
      data: { status: "REVIEWED", reviewedAt: new Date() },
    });
    await logAdminAction(
      admin,
      "PASSWORD_RESET_REQUEST_REVIEWED",
      "PASSWORD_RESET_REQUEST",
      request.id,
      `Reviewed password reset request for ${request.user.name} (${request.user.email ?? "no email"})`
    );
  }

  revalidatePath("/admin");
  redirect("/admin?tab=password-resets");
}
