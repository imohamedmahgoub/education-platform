import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { isPastDue } from "@/lib/assessments";
import TakeAssessment from "./take-assessment";

export const instant = false;

export default async function AssessmentPage({ params }: { params: Promise<{ courseId: string; assessmentId: string }> }) {
  const { courseId, assessmentId } = await params;
  const user = await requireRole("STUDENT", "/", `/login?redirectTo=${encodeURIComponent(`/learn/${courseId}/assessments/${assessmentId}`)}`);

  const assessment = await prisma.assessment.findFirst({
    where: {
      id: assessmentId,
      courseId,
      isPublished: true,
      course: {
        isPublished: true,
        teacher: { applicationStatus: "APPROVED", user: { isActive: true } },
        enrollments: { some: { studentId: user.id } },
      },
    },
    include: {
      questions: { orderBy: { position: "asc" } },
      submissions: { where: { studentId: user.id }, take: 1 },
    },
  });
  if (!assessment) notFound();

  const submission = assessment.submissions[0] ?? null;

  return (
    <TakeAssessment
      courseId={courseId}
      assessment={{
        id: assessment.id,
        kind: assessment.kind,
        title: assessment.title,
        instructions: assessment.instructions,
        dueAt: assessment.dueAt?.toISOString() ?? null,
        closed: isPastDue(assessment.dueAt),
        // Correct answers reach the browser only after this student has submitted
        questions: assessment.questions.map((q) => ({
          id: q.id,
          text: q.text,
          options: q.options,
          correctIndex: submission ? q.correctIndex : null,
        })),
      }}
      submission={submission && {
        answers: submission.answers,
        textAnswer: submission.textAnswer,
        score: submission.score,
        total: submission.total,
        feedback: submission.feedback,
        graded: submission.gradedAt !== null,
      }}
    />
  );
}
