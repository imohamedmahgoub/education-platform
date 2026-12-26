import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import AssessmentEditor from "./assessment-editor";

export const instant = false;

export default async function TeacherAssessmentPage({ params }: { params: Promise<{ courseId: string; assessmentId: string }> }) {
  const { courseId, assessmentId } = await params;
  const user = await requireRole("TEACHER", "/");
  if (user.teacherProfile?.applicationStatus !== "APPROVED") redirect("/teacher/pending");

  const assessment = await prisma.assessment.findFirst({
    where: { id: assessmentId, courseId, course: { teacher: { userId: user.id } } },
    include: {
      questions: { orderBy: { position: "asc" } },
      submissions: { orderBy: { submittedAt: "desc" }, include: { student: { select: { name: true } } } },
    },
  });
  if (!assessment) notFound();

  return <AssessmentEditor assessment={assessment} />;
}
