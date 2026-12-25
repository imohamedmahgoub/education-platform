import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();

  if (!user || !["STUDENT", "TEACHER"].includes(user.role)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (user.role === "TEACHER" && user.teacherProfile?.applicationStatus !== "APPROVED") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const conversationWhere = user.role === "STUDENT"
    ? { studentId: user.id }
    : { teacher: { userId: user.id } };

  const [conversations, unreadGroups] = await Promise.all([
    prisma.conversation.findMany({
      where: conversationWhere,
      orderBy: { updatedAt: "desc" },
      take: 8,
      include: {
        course: { select: { title: true } },
        student: { select: { name: true } },
        teacher: { select: { user: { select: { name: true } } } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { content: true, createdAt: true },
        },
      },
    }),
    prisma.message.groupBy({
      by: ["conversationId"],
      where: {
        readAt: null,
        senderId: { not: user.id },
        conversation: conversationWhere,
      },
      _count: { _all: true },
    }),
  ]);

  const unreadByConversation = new Map(
    unreadGroups.map((group) => [group.conversationId, group._count._all]),
  );
  const unreadCount = unreadGroups.reduce(
    (total, group) => total + group._count._all,
    0,
  );

  return NextResponse.json({
    unreadCount,
    conversations: conversations.map((conversation) => ({
      id: conversation.id,
      courseTitle: conversation.course.title,
      otherName: user.role === "STUDENT"
        ? conversation.teacher.user.name
        : conversation.student.name,
      lastMessage: conversation.messages[0]?.content ?? "",
      updatedAt: conversation.messages[0]?.createdAt.toISOString() ?? conversation.updatedAt.toISOString(),
      unreadCount: unreadByConversation.get(conversation.id) ?? 0,
    })),
  });
}
