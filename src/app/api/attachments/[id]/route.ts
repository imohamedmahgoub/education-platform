import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { id } = await params;
  // The owning teacher, an enrolled student, or an admin
  const access =
    user.role === "ADMIN"
      ? {}
      : user.role === "TEACHER"
        ? { lesson: { course: { teacher: { userId: user.id } } } }
        : {
            lesson: {
              course: {
                isPublished: true,
                teacher: { applicationStatus: "APPROVED" as const, user: { isActive: true } },
                enrollments: { some: { studentId: user.id } },
              },
            },
          };

  const attachment = await prisma.lessonAttachment.findFirst({
    where: { id, ...access },
    select: { fileName: true, data: true },
  });
  if (!attachment) return NextResponse.json({ error: "not_found" }, { status: 404 });

  return new NextResponse(new Uint8Array(attachment.data), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="lesson.pdf"; filename*=UTF-8''${encodeURIComponent(attachment.fileName)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
