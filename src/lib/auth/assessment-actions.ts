"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { createNotifications } from "@/lib/notifications";
import { HOMEWORK_TOTAL, gradeQuiz, isPastDue, normalizeQuestion } from "@/lib/assessments";

export type FormState = { error?: { ar: string; en: string }; ok?: boolean };

const fail = (ar: string, en: string): FormState => ({ error: { ar, en } });
const denied = () => fail("مش مسموحلك تعمل الإجراء ده.", "You are not allowed to do this.");
const read = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

async function getTeacherId() {
  const user = await requireRole("TEACHER", "/");
  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, applicationStatus: true },
  });
  return profile?.applicationStatus === "APPROVED" ? profile.id : null;
}

async function getOwnedAssessment(id: string) {
  const teacherId = await getTeacherId();
  if (!teacherId || !id) return null;
  return prisma.assessment.findFirst({
    where: { id, course: { teacherId } },
    include: { _count: { select: { questions: true, submissions: true } } },
  });
}

function refresh(courseId: string) {
  revalidatePath(`/teacher/courses/${courseId}`, "layout");
  revalidatePath(`/learn/${courseId}`, "layout");
}

export async function createAssessmentAction(_: FormState, data: FormData): Promise<FormState> {
  const teacherId = await getTeacherId();
  const courseId = read(data, "courseId");
  if (!teacherId || !(await prisma.course.findFirst({ where: { id: courseId, teacherId }, select: { id: true } }))) return denied();

  const kind = read(data, "kind") === "HOMEWORK" ? "HOMEWORK" : "QUIZ";
  const title = read(data, "title");
  const instructions = read(data, "instructions");
  const due = read(data, "dueAt");
  const dueAt = due ? new Date(due) : null;

  if (title.length < 3 || title.length > 120) return fail("العنوان لازم يكون من 3 لـ 120 حرف.", "Title must be 3 to 120 characters.");
  if (instructions.length > 3000) return fail("التعليمات طويلة جدًا.", "Instructions are too long.");
  if (kind === "HOMEWORK" && !instructions) return fail("اكتب المطلوب في الواجب.", "Describe the homework task.");
  if (dueAt && (Number.isNaN(dueAt.getTime()) || isPastDue(dueAt))) return fail("آخر ميعاد لازم يكون في المستقبل.", "The deadline must be in the future.");

  const created = await prisma.assessment.create({
    data: { courseId, kind, title, instructions: instructions || null, dueAt },
  });
  refresh(courseId);
  redirect(`/teacher/courses/${courseId}/assessments/${created.id}`);
}

export async function addQuestionAction(_: FormState, data: FormData): Promise<FormState> {
  const assessment = await getOwnedAssessment(read(data, "assessmentId"));
  if (!assessment || assessment.kind !== "QUIZ") return denied();
  if (assessment.isPublished || assessment._count.submissions) return fail("الأسئلة بتتقفل بعد النشر أو أول تسليم.", "Questions are locked once published or submitted.");
  if (assessment._count.questions >= 50) return fail("الحد الأقصى 50 سؤال.", "The limit is 50 questions.");

  const question = normalizeQuestion(
    read(data, "text"),
    [0, 1, 2, 3].map((i) => read(data, `option${i}`)),
    Number(data.get("correct") ?? -1),
  );
  if (!question) return fail("اكتب السؤال واختيارين على الأقل، وحدد الإجابة الصح.", "Enter the question, at least two choices, and mark the correct one.");

  const last = await prisma.question.findFirst({ where: { assessmentId: assessment.id }, orderBy: { position: "desc" } });
  await prisma.question.create({ data: { ...question, assessmentId: assessment.id, position: (last?.position ?? -1) + 1 } });
  refresh(assessment.courseId);
  return { ok: true };
}

export async function deleteQuestionAction(_: FormState, data: FormData): Promise<FormState> {
  const assessment = await getOwnedAssessment(read(data, "assessmentId"));
  if (!assessment || assessment.isPublished || assessment._count.submissions) return denied();
  await prisma.question.deleteMany({ where: { id: read(data, "questionId"), assessmentId: assessment.id } });
  refresh(assessment.courseId);
  return { ok: true };
}

export async function setAssessmentPublishedAction(_: FormState, data: FormData): Promise<FormState> {
  const assessment = await getOwnedAssessment(read(data, "assessmentId"));
  if (!assessment) return denied();
  const publish = read(data, "publish") === "true";
  if (publish && assessment.kind === "QUIZ" && !assessment._count.questions) return fail("ضيف سؤال واحد على الأقل قبل النشر.", "Add at least one question before publishing.");

  await prisma.assessment.update({ where: { id: assessment.id }, data: { isPublished: publish } });

  if (publish && !assessment.isPublished) {
    const enrollments = await prisma.enrollment.findMany({ where: { courseId: assessment.courseId }, select: { studentId: true } });
    const quiz = assessment.kind === "QUIZ";
    await createNotifications(enrollments.map(({ studentId }) => ({
      userId: studentId,
      type: "ASSESSMENT",
      titleAr: quiz ? "اختبار جديد" : "واجب جديد",
      titleEn: quiz ? "New quiz" : "New homework",
      bodyAr: assessment.title,
      bodyEn: assessment.title,
      link: `/learn/${assessment.courseId}/assessments/${assessment.id}`,
    })));
  }
  refresh(assessment.courseId);
  return { ok: true };
}

export async function deleteAssessmentAction(_: FormState, data: FormData): Promise<FormState> {
  const assessment = await getOwnedAssessment(read(data, "assessmentId"));
  if (!assessment) return denied();
  // Students' grades are never deleted from here
  if (assessment._count.submissions) return fail("فيه طلاب سلّموا، فمينفعش يتمسح. تقدر تخفيه بإلغاء النشر.", "Students have submitted, so it can't be deleted. Unpublish it instead.");
  await prisma.assessment.delete({ where: { id: assessment.id } });
  refresh(assessment.courseId);
  redirect(`/teacher/courses/${assessment.courseId}`);
}

export async function gradeSubmissionAction(_: FormState, data: FormData): Promise<FormState> {
  const assessment = await getOwnedAssessment(read(data, "assessmentId"));
  if (!assessment || assessment.kind !== "HOMEWORK") return denied();

  const raw = read(data, "score");
  const score = Number(raw);
  const feedback = read(data, "feedback");
  if (!raw || !Number.isInteger(score) || score < 0 || score > HOMEWORK_TOTAL) return fail(`الدرجة من 0 لـ ${HOMEWORK_TOTAL}.`, `The score is from 0 to ${HOMEWORK_TOTAL}.`);
  if (feedback.length > 2000) return fail("التعليق طويل جدًا.", "Feedback is too long.");

  const submission = await prisma.submission.findFirst({ where: { id: read(data, "submissionId"), assessmentId: assessment.id } });
  if (!submission) return denied();

  await prisma.submission.update({ where: { id: submission.id }, data: { score, feedback: feedback || null, gradedAt: new Date() } });
  await createNotifications([{
    userId: submission.studentId,
    type: "GRADE",
    titleAr: "الواجب اتصحح",
    titleEn: "Homework graded",
    bodyAr: `${assessment.title}: ${score} من ${HOMEWORK_TOTAL}`,
    bodyEn: `${assessment.title}: ${score} of ${HOMEWORK_TOTAL}`,
    link: `/learn/${assessment.courseId}/assessments/${assessment.id}`,
  }]);
  refresh(assessment.courseId);
  return { ok: true };
}

export async function submitAssessmentAction(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireRole("STUDENT", "/");
  const assessment = await prisma.assessment.findFirst({
    where: {
      id: read(data, "assessmentId"),
      isPublished: true,
      course: {
        isPublished: true,
        teacher: { applicationStatus: "APPROVED", user: { isActive: true } },
        enrollments: { some: { studentId: user.id } },
      },
    },
    include: {
      questions: { orderBy: { position: "asc" } },
      course: { select: { teacher: { select: { userId: true } } } },
    },
  });
  if (!assessment) return denied();
  if (isPastDue(assessment.dueAt)) return fail("ميعاد التسليم خلص.", "The deadline has passed.");

  const key = { assessmentId_studentId: { assessmentId: assessment.id, studentId: user.id } };
  const existing = await prisma.submission.findUnique({ where: key });

  if (assessment.kind === "QUIZ") {
    if (existing) return fail("أنت سلّمت الاختبار ده قبل كده.", "You already submitted this quiz.");
    const answers = assessment.questions.map((q) => {
      const value = data.get(`q_${q.id}`);
      return value === null ? -1 : Number(value);
    });
    if (answers.some((a, i) => !Number.isInteger(a) || a < 0 || a >= assessment.questions[i].options.length)) {
      return fail("جاوب على كل الأسئلة.", "Answer every question.");
    }
    // The unique index rejects a second submission sent at the same moment
    await prisma.submission.create({
      data: {
        assessmentId: assessment.id,
        studentId: user.id,
        answers,
        score: gradeQuiz(assessment.questions.map((q) => q.correctIndex), answers),
        total: assessment.questions.length,
        gradedAt: new Date(),
      },
    });
  } else {
    const textAnswer = read(data, "textAnswer");
    if (textAnswer.length < 2 || textAnswer.length > 10000) return fail("اكتب إجابتك (حتى 10000 حرف).", "Write your answer (up to 10,000 characters).");
    if (existing?.gradedAt) return fail("الواجب اتصحح خلاص.", "This homework is already graded.");
    await prisma.submission.upsert({
      where: key,
      create: { assessmentId: assessment.id, studentId: user.id, answers: [], textAnswer, total: HOMEWORK_TOTAL },
      update: { textAnswer, submittedAt: new Date() },
    });
  }

  // Only the first hand-in notifies; editing a homework answer doesn't
  if (!existing) {
    const quiz = assessment.kind === "QUIZ";
    try {
      await createNotifications([{
        userId: assessment.course.teacher.userId,
        type: "SUBMISSION",
        titleAr: quiz ? "طالب حل اختبار" : "طالب سلّم واجب",
        titleEn: quiz ? "A student took a quiz" : "A student submitted homework",
        bodyAr: `${user.name}: ${assessment.title}`,
        bodyEn: `${user.name}: ${assessment.title}`,
        link: `/teacher/courses/${assessment.courseId}/assessments/${assessment.id}`,
      }]);
    } catch (error) {
      // The answers are already saved, so a failed notification must not look like a failed submit
      console.error("Submission notification failed", error);
    }
    revalidatePath("/teacher");
    revalidatePath("/notifications");
  }
  refresh(assessment.courseId);
  return { ok: true };
}

export async function deleteAttachmentAction(_: FormState, data: FormData): Promise<FormState> {
  const teacherId = await getTeacherId();
  if (!teacherId) return denied();
  const attachment = await prisma.lessonAttachment.findFirst({
    where: { id: read(data, "attachmentId"), lesson: { course: { teacherId } } },
    select: { id: true, lesson: { select: { courseId: true } } },
  });
  if (!attachment) return denied();
  await prisma.lessonAttachment.delete({ where: { id: attachment.id } });
  refresh(attachment.lesson.courseId);
  return { ok: true };
}
