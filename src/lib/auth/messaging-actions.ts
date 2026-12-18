"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { createNotifications } from "@/lib/notifications";

export async function sendCourseMessageAction(input: {
  courseId: string;
  content: string;
}) {
  const user = await getCurrentUser();
  if (!user || !["STUDENT", "TEACHER"].includes(user.role)) {
    return { error: "unauthorized" };
  }
  const courseId = String(input.courseId ?? "").trim();
  const content = String(input.content ?? "").trim();
  if (!courseId || !content || content.length > 3000) return { error: "invalid" };

  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      isPublished: true,
      teacher: { applicationStatus: "APPROVED", user: { isActive: true } },
      ...(user.role === "TEACHER" ? { teacher: { userId: user.id } } : {}),
    },
    select: { id: true, title: true, teacherId: true, teacher: { select: { userId: true } } },
  });
  if (!course) return { error: "course_not_found" };

  let studentId = user.id;
  if (user.role === "STUDENT") {
    const enrollment = await prisma.enrollment.findUnique({
      where: { studentId_courseId: { studentId: user.id, courseId } },
      select: { id: true },
    });
    if (!enrollment) return { error: "not_enrolled" };
  } else {
    const conversationId = String(input.courseId);
    void conversationId;
    return { error: "select_student" };
  }

  const conversation = await prisma.conversation.upsert({
    where: {
      courseId_studentId_teacherId: {
        courseId,
        studentId,
        teacherId: course.teacherId,
      },
    },
    create: { courseId, studentId, teacherId: course.teacherId },
    update: {},
  });

  await prisma.message.create({
    data: { conversationId: conversation.id, senderId: user.id, content },
  });
  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { updatedAt: new Date() },
  });
  await createNotifications([{
    userId: user.role === "STUDENT" ? course.teacher.userId : studentId,
    type: "MESSAGE",
    titleAr: "رسالة جديدة",
    titleEn: "New message",
    bodyAr: `لديك رسالة جديدة بخصوص كورس ${course.title}`,
    bodyEn: `You have a new message about ${course.title}`,
    link: `/messages/${conversation.id}`,
  }]);
  revalidatePath("/messages");
  revalidatePath(`/messages/${conversation.id}`);
  return { success: true, conversationId: conversation.id };
}

export async function replyToConversationAction(input: {
  conversationId: string;
  content: string;
}) {
  const user = await getCurrentUser();
  if (!user || !["STUDENT", "TEACHER"].includes(user.role)) return { error: "unauthorized" };
  const conversationId = String(input.conversationId ?? "").trim();
  const content = String(input.content ?? "").trim();
  if (!conversationId || !content || content.length > 3000) return { error: "invalid" };

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [
        { studentId: user.id },
        { teacher: { userId: user.id } },
      ],
    },
    include: {
      course: { select: { title: true } },
      student: { select: { id: true } },
      teacher: { select: { userId: true } },
    },
  });
  if (!conversation) return { error: "not_found" };

  await prisma.message.create({
    data: { conversationId, senderId: user.id, content },
  });
  await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
  const recipientId = user.id === conversation.studentId
    ? conversation.teacher.userId
    : conversation.student.id;
  await createNotifications([{
    userId: recipientId,
    type: "MESSAGE",
    titleAr: "رسالة جديدة",
    titleEn: "New message",
    bodyAr: `لديك رسالة جديدة بخصوص كورس ${conversation.course.title}`,
    bodyEn: `You have a new message about ${conversation.course.title}`,
    link: `/messages/${conversationId}`,
  }]);
  revalidatePath("/messages");
  revalidatePath(`/messages/${conversationId}`);
  return { success: true };
}

export async function startCourseConversationAction(courseId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") return { error: "unauthorized" };
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: user.id, courseId } },
    select: { id: true },
  });
  if (!enrollment) return { error: "not_enrolled" };
  const course = await prisma.course.findFirst({
    where: { id: courseId, isPublished: true, teacher: { applicationStatus: "APPROVED", user: { isActive: true } } },
    select: { id: true, teacherId: true },
  });
  if (!course) return { error: "course_not_found" };
  const conversation = await prisma.conversation.upsert({
    where: { courseId_studentId_teacherId: { courseId, studentId: user.id, teacherId: course.teacherId } },
    create: { courseId, studentId: user.id, teacherId: course.teacherId },
    update: {},
  });
  revalidatePath("/messages");
  return { conversationId: conversation.id };
}
