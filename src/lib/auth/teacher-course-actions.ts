"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

function read(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}

async function getApprovedTeacher() {
  const user = await requireRole("TEACHER", "/");
  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: {
      id: true,
      applicationStatus: true,
      subjects: { select: { id: true } },
    },
  });

  if (!profile || profile.applicationStatus !== "APPROVED") {
    throw new Error("Approved teacher account required.");
  }

  return profile;
}

function validateCourse(data: FormData) {
  const title = read(data, "title");
  const description = read(data, "description");
  const subjectId = read(data, "subjectId");
  const stage = read(data, "stage");
  const grade = Number(read(data, "grade"));
  const price = Number(read(data, "price") || 0);

  if (title.length < 3 || title.length > 120) {
    throw new Error("Course title must be between 3 and 120 characters.");
  }
  if (description.length > 3000) throw new Error("Description is too long.");
  if (!["PREPARATORY", "SECONDARY"].includes(stage)) {
    throw new Error("Invalid course stage.");
  }
  if (!Number.isInteger(grade) || grade < 1 || grade > 3) {
    throw new Error("Invalid course grade.");
  }
  if (!Number.isFinite(price) || price < 0 || price > 99999999) {
    throw new Error("Invalid course price.");
  }

  return {
    title,
    description: description || null,
    subjectId,
    stage: stage as "PREPARATORY" | "SECONDARY",
    grade,
    price,
  };
}

async function validateSubject(teacher: Awaited<ReturnType<typeof getApprovedTeacher>>, subjectId: string) {
  if (!subjectId || !teacher.subjects.some((subject) => subject.id === subjectId)) {
    throw new Error("You can only use subjects assigned to your teacher profile.");
  }
}

function refreshTeacherPages() {
  revalidatePath("/teacher");
  revalidatePath("/courses");
  revalidatePath("/subjects");
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function saveTeacherCourseAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const id = read(data, "id");
  const values = validateCourse(data);

  await validateSubject(teacher, values.subjectId);

  if (id) {
    const existing = await prisma.course.findFirst({
      where: { id, teacherId: teacher.id },
      select: { id: true },
    });
    if (!existing) throw new Error("Course not found or access denied.");

    await prisma.course.update({
      where: { id: existing.id },
      data: {
        title: values.title,
        description: values.description,
        subjectId: values.subjectId,
        stage: values.stage,
        grade: values.grade,
        price: values.price,
      },
    });
  } else {
    await prisma.course.create({
      data: {
        ...values,
        teacherId: teacher.id,
        isPublished: false,
      },
    });
  }

  refreshTeacherPages();
}

export async function deleteTeacherCourseAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const id = read(data, "id");
  if (!id) throw new Error("Course ID is required.");

  const course = await prisma.course.findFirst({
    where: { id, teacherId: teacher.id },
    select: {
      id: true,
      _count: { select: { enrollments: true, liveSessions: true } },
    },
  });

  if (!course) throw new Error("Course not found or access denied.");
  if (course._count.enrollments > 0 || course._count.liveSessions > 0) {
    throw new Error("This course has student enrollments or live sessions and cannot be deleted.");
  }

  await prisma.course.delete({ where: { id: course.id } });
  refreshTeacherPages();
}

function validateVideoUrl(value: string) {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid video URL.");
  }
  if (url.protocol !== "https:") {
    throw new Error("Video links must use HTTPS.");
  }
  return url.toString();
}

function getYouTubeVideoId(value: string | null) {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const pathParts = url.pathname.split("/").filter(Boolean);
      const pathVideoId =
        ["shorts", "embed", "live"].includes(pathParts[0] ?? "")
          ? pathParts[1]
          : null;
      const id = url.searchParams.get("v") ?? pathVideoId;
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
  } catch {
    return null;
  }

  return null;
}

function parseYouTubeDuration(value: string) {
  const match = value.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!match) return null;

  const seconds =
    Number(match[1] ?? 0) * 86400 +
    Number(match[2] ?? 0) * 3600 +
    Number(match[3] ?? 0) * 60 +
    Number(match[4] ?? 0);

  return seconds > 0 ? seconds : null;
}

async function detectYouTubeDuration(videoUrl: string | null) {
  const apiKey = process.env.YOUTUBE_DATA_API_KEY;
  const videoId = getYouTubeVideoId(videoUrl ?? "");

  if (!apiKey || !videoId) return null;

  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoId}&key=${encodeURIComponent(apiKey)}`,
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );

    if (!response.ok) return null;

    const payload = (await response.json()) as {
      items?: { contentDetails?: { duration?: string } }[];
    };

    const duration = payload.items?.[0]?.contentDetails?.duration;
    return duration ? parseYouTubeDuration(duration) : null;
  } catch {
    return null;
  }
}

async function resolveLessonDuration(
  values: ReturnType<typeof validateLesson>,
) {
  if (values.durationSeconds !== null) return values;

  const detectedDuration = await detectYouTubeDuration(values.videoUrl);
  return { ...values, durationSeconds: detectedDuration };
}

function validateLesson(data: FormData) {
  const title = read(data, "title");
  const videoUrl = validateVideoUrl(read(data, "videoUrl"));
  const durationValue = read(data, "durationMinutes");
  const durationMinutes = durationValue ? Number(durationValue) : null;
  const durationSeconds = durationMinutes === null ? null : durationMinutes * 60;

  if (title.length < 2 || title.length > 160) {
    throw new Error("Lesson title must be between 2 and 160 characters.");
  }
  if (
    durationMinutes !== null &&
    (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440)
  ) {
    throw new Error("Lesson duration must be between 1 and 1440 minutes.");
  }

  return { title, videoUrl, durationSeconds };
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

export async function createTeacherLessonAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const courseId = read(data, "courseId");
  await getOwnedCourse(courseId, teacher.id);
  const values = await resolveLessonDuration(validateLesson(data));

  let created = false;

  for (let attempt = 0; attempt < 3 && !created; attempt++) {
    try {
      await prisma.$transaction(
        async (tx) => {
          const lastLesson = await tx.lesson.findFirst({
            where: { courseId },
            orderBy: { position: "desc" },
            select: { position: true },
          });

          await tx.lesson.create({
            data: {
              ...values,
              courseId,
              position: (lastLesson?.position ?? -1) + 1,
            },
          });
        },
        { isolationLevel: "Serializable" },
      );

      created = true;
    } catch (error) {
      const isSerializationConflict =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2034";

      if (!isSerializationConflict || attempt === 2) {
        throw error;
      }
    }
  }

  refreshTeacherPages();
}

export async function updateTeacherLessonAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const courseId = read(data, "courseId");
  const lessonId = read(data, "lessonId");
  await getOwnedCourse(courseId, teacher.id);
  const values = await resolveLessonDuration(validateLesson(data));

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, courseId, course: { teacherId: teacher.id } },
    select: { id: true },
  });
  if (!lesson) throw new Error("Lesson not found or access denied.");

  await prisma.lesson.update({
    where: { id: lesson.id },
    data: values,
  });

  refreshTeacherPages();
}

export async function deleteTeacherLessonAction(data: FormData) {
  const teacher = await getApprovedTeacher();
  const courseId = read(data, "courseId");
  const lessonId = read(data, "lessonId");
  await getOwnedCourse(courseId, teacher.id);

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, courseId, course: { teacherId: teacher.id } },
    select: { id: true },
  });
  if (!lesson) throw new Error("Lesson not found or access denied.");

  await prisma.lesson.delete({ where: { id: lesson.id } });
  refreshTeacherPages();
}
