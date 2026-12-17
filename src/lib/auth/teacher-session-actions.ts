"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { createNotifications } from "@/lib/notifications";

const SESSION_STATUSES = ["SCHEDULED", "LIVE", "ENDED", "CANCELLED"] as const;
type SessionStatus = (typeof SESSION_STATUSES)[number];

function read(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}

async function getApprovedTeacher() {
  const user = await requireRole("TEACHER", "/");
  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, applicationStatus: true },
  });
  if (!profile || profile.applicationStatus !== "APPROVED") {
    throw new Error("Approved teacher account required.");
  }
  return profile;
}

async function getOwnedCourse(courseId: string, teacherId: string) {
  if (!courseId) throw new Error("Course ID is required.");
  const course = await prisma.course.findFirst({
    where: { id: courseId, teacherId },
    select: { id: true },
  });
  if (!course) throw new Error("Course not found or access denied.");
  return course;
}

async function getOwnedSession(sessionId: string, teacherId: string) {
  if (!sessionId) throw new Error("Session ID is required.");
  const session = await prisma.liveSession.findFirst({
    where: { id: sessionId, course: { teacherId } },
    select: { id: true, courseId: true },
  });
  if (!session) throw new Error("Session not found or access denied.");
  return session;
}

function validateOptionalUrl(value: string, fieldName: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") throw new Error();
    return url.toString();
  } catch {
    throw new Error("Invalid " + fieldName + ". Use an HTTPS URL.");
  }
}

function validateSession(data: FormData) {
  const courseId = read(data, "courseId");
  const title = read(data, "title");
  const startsAtValue = read(data, "startsAt");
  const timezoneOffsetValue = read(data, "timezoneOffset");
  const timezoneOffset = Number(timezoneOffsetValue);
  const dateTimeMatch = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(startsAtValue);
  const durationMinutes = Number(read(data, "durationMinutes"));

  let startsAt = new Date(Number.NaN);
  if (dateTimeMatch) {
    const [, year, month, day, hour, minute] = dateTimeMatch;
    const localTimestamp = Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
    );
    const localDate = new Date(localTimestamp);
    const isValidDateTime =
      localDate.getUTCFullYear() === Number(year) &&
      localDate.getUTCMonth() === Number(month) - 1 &&
      localDate.getUTCDate() === Number(day) &&
      Number(hour) <= 23 &&
      Number(minute) <= 59;

    if (isValidDateTime) {
      startsAt = new Date(localTimestamp + timezoneOffset * 60_000);
    }
  }

  if (!title || title.length > 160) {
    throw new Error("Session title is required and must be at most 160 characters.");
  }
  if (
    Number.isNaN(startsAt.getTime()) ||
    !timezoneOffsetValue ||
    !Number.isInteger(timezoneOffset) ||
    Math.abs(timezoneOffset) > 840 ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 1 ||
    durationMinutes > 1440
  ) {
    throw new Error("Invalid session date or duration.");
  }

  return {
    courseId,
    title,
    startsAt,
    durationMinutes,
    meetingUrl: validateOptionalUrl(read(data, "meetingUrl"), "meeting URL"),
    recordingUrl: validateOptionalUrl(read(data, "recordingUrl"), "recording URL"),
  };
}

async function notifyCourseStudents(
  courseId: string,
  type: string,
  titleAr: string,
  titleEn: string,
  bodyAr: string,
  bodyEn: string,
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      enrollments: { select: { studentId: true } },
    },
  });

  if (!course?.enrollments.length) return;

  await createNotifications(course.enrollments.map(({ studentId }) => ({
    userId: studentId,
    type,
    titleAr,
    titleEn,
    bodyAr,
    bodyEn,
    link: `/student`,
  })));
}

function refreshTeacherPages() {
  revalidatePath("/teacher");
  revalidatePath("/courses");
  revalidatePath("/subjects");
  revalidatePath("/");
}

export async function saveTeacherSessionAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const sessionId = read(data, "id");
  const values = validateSession(data);
  await getOwnedCourse(values.courseId, teacher.id);

  if (sessionId) {
    const session = await getOwnedSession(sessionId, teacher.id);
    await prisma.liveSession.update({
      where: { id: session.id },
      data: values,
    });
  } else {
    await prisma.liveSession.create({ data: values });
  }

  await notifyCourseStudents(
    values.courseId,
    "LIVE_SESSION",
    "تم تحديث موعد محاضرة مباشرة",
    "A live session was scheduled or updated",
    `تم تحديد أو تحديث موعد محاضرة "${values.title}".`,
    `A live session "${values.title}" was scheduled or updated.`,
  );
  refreshTeacherPages();
}

export async function updateTeacherSessionStatusAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const sessionId = read(data, "sessionId");
  const status = read(data, "status");
  if (!SESSION_STATUSES.includes(status as SessionStatus)) {
    throw new Error("Invalid live session status.");
  }
  const session = await getOwnedSession(sessionId, teacher.id);
  await prisma.liveSession.update({
    where: { id: session.id },
    data: { status: status as SessionStatus },
  });
  await notifyCourseStudents(
    session.courseId,
    "LIVE_SESSION",
    "تم تحديث حالة المحاضرة المباشرة",
    "Live session status updated",
    `تم تحديث حالة المحاضرة إلى "${status}".`,
    `The live session status changed to "${status}".`,
  );
  refreshTeacherPages();
}

export async function deleteTeacherSessionAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const sessionId = read(data, "sessionId");
  const session = await getOwnedSession(sessionId, teacher.id);
  await prisma.liveSession.delete({ where: { id: session.id } });
  refreshTeacherPages();
}
