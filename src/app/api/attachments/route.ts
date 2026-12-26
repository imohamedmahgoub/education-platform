import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { MAX_ATTACHMENTS_PER_LESSON, MAX_ATTACHMENT_BYTES, isPdf } from "@/lib/assessments";

const reply = (status: number, error: string) => NextResponse.json({ error }, { status });

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  try {
    return origin !== null && new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return reply(403, "forbidden");
  const user = await getCurrentUser();
  if (!user || user.role !== "TEACHER" || user.teacherProfile?.applicationStatus !== "APPROVED") return reply(403, "forbidden");

  // Refuse oversized requests before reading them
  if (Number(request.headers.get("content-length") ?? 0) > MAX_ATTACHMENT_BYTES + 100_000) return reply(413, "too_large");

  const form = await request.formData();
  const file = form.get("file");
  const lessonId = String(form.get("lessonId") ?? "");
  if (!(file instanceof File)) return reply(400, "missing_file");
  if (file.size > MAX_ATTACHMENT_BYTES) return reply(413, "too_large");

  const data = new Uint8Array(await file.arrayBuffer());
  if (!isPdf(data)) return reply(400, "not_pdf");

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, course: { teacher: { userId: user.id } } },
    select: { id: true, _count: { select: { attachments: true } } },
  });
  if (!lesson) return reply(404, "not_found");
  if (lesson._count.attachments >= MAX_ATTACHMENTS_PER_LESSON) return reply(409, "too_many");

  await prisma.lessonAttachment.create({
    data: { lessonId: lesson.id, fileName: file.name.slice(-150) || "file.pdf", sizeBytes: file.size, data },
    select: { id: true },
  });
  return NextResponse.json({ ok: true });
}
