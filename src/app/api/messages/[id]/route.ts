import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || !["STUDENT", "TEACHER"].includes(user.role)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (user.role === "TEACHER" && user.teacherProfile?.applicationStatus !== "APPROVED") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const conversation = await prisma.conversation.findFirst({
    where: {
      id,
      OR: [{ studentId: user.id }, { teacher: { userId: user.id } }],
    },
    select: { id: true },
  });
  if (!conversation) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  await prisma.message.updateMany({
    where: { conversationId: id, senderId: { not: user.id }, readAt: null },
    data: { readAt: new Date() },
  });

  const messages = await prisma.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: "asc" },
    include: { sender: { select: { name: true } } },
  });

  return NextResponse.json({
    messages: messages.map((message) => ({
      id: message.id,
      senderId: message.senderId,
      mine: message.senderId === user.id,
      readAt: message.readAt?.toISOString() ?? null,
      senderName: message.sender.name,
      content: message.content,
      createdAt: message.createdAt.toISOString(),
    })),
  });
}
