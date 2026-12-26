"use client";

import { useLanguage } from "@/app/language-provider";
import ActionForm from "@/components/shared/ActionForm";
import PageShell, { cardClass, inputClass } from "@/components/shared/PageShell";
import {
  addQuestionAction,
  deleteAssessmentAction,
  deleteQuestionAction,
  gradeSubmissionAction,
  setAssessmentPublishedAction,
} from "@/lib/auth/assessment-actions";
import { HOMEWORK_TOTAL } from "@/lib/assessments";

type Assessment = {
  id: string;
  courseId: string;
  kind: "QUIZ" | "HOMEWORK";
  title: string;
  instructions: string | null;
  isPublished: boolean;
  questions: { id: string; text: string; options: string[]; correctIndex: number }[];
  submissions: { id: string; answers: number[]; textAnswer: string | null; score: number | null; total: number; feedback: string | null; student: { name: string } }[];
};

export default function AssessmentEditor({ assessment }: { assessment: Assessment }) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const quiz = assessment.kind === "QUIZ";
  const locked = assessment.isPublished || assessment.submissions.length > 0;
  const id = <input type="hidden" name="assessmentId" value={assessment.id} />;

  return (
    <PageShell back={`/teacher/courses/${assessment.courseId}`} backLabel={ar ? "الرجوع للكورس" : "Back to course"} title={assessment.title}>
      {assessment.instructions && <p className={`${cardClass} whitespace-pre-wrap text-sm leading-7`}>{assessment.instructions}</p>}

      <div className="flex flex-wrap items-start gap-3">
        <ActionForm action={setAssessmentPublishedAction} submit={assessment.isPublished ? (ar ? "إلغاء النشر" : "Unpublish") : (ar ? "نشر للطلاب" : "Publish to students")}>
          {id}
          <input type="hidden" name="publish" value={String(!assessment.isPublished)} />
        </ActionForm>
        {assessment.submissions.length === 0 && (
          <ActionForm action={deleteAssessmentAction} submit={ar ? "حذف" : "Delete"} danger confirm={ar ? "تحذفه نهائيًا؟" : "Delete permanently?"}>{id}</ActionForm>
        )}
      </div>

      {quiz && (
        <>
          <h2 className="text-lg font-black">{ar ? "الأسئلة" : "Questions"} ({assessment.questions.length})</h2>
          {assessment.questions.map((question, index) => (
            <section key={question.id} className={`${cardClass} space-y-2`}>
              <h3 className="font-extrabold">{index + 1}. {question.text}</h3>
              <ul className="space-y-1 text-sm">
                {question.options.map((option, i) => (
                  <li key={i} className={i === question.correctIndex ? "font-bold text-emerald-700" : "text-slate-500"}>
                    {i === question.correctIndex ? "✓ " : "○ "}{option}
                  </li>
                ))}
              </ul>
              {!locked && (
                <ActionForm action={deleteQuestionAction} submit={ar ? "حذف السؤال" : "Delete question"} danger>
                  {id}
                  <input type="hidden" name="questionId" value={question.id} />
                </ActionForm>
              )}
            </section>
          ))}

          {locked ? (
            <p className="text-sm text-slate-500">{ar ? "الأسئلة مقفولة بعد النشر أو أول تسليم." : "Questions are locked once published or submitted."}</p>
          ) : (
            <div className={cardClass}>
              <ActionForm action={addQuestionAction} submit={ar ? "إضافة السؤال" : "Add question"} resetOnSuccess>
                {id}
                <textarea name="text" required maxLength={500} rows={2} placeholder={ar ? "نص السؤال" : "Question"} className={inputClass} />
                <p className="text-xs font-bold text-slate-500">{ar ? "اكتب اختيارين على الأقل، وعلّم على الصح" : "Enter at least two choices and mark the correct one"}</p>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input type="radio" name="correct" value={i} required aria-label={`${ar ? "الإجابة الصحيحة" : "Correct answer"} ${i + 1}`} />
                    <input name={`option${i}`} required={i < 2} maxLength={200} placeholder={`${ar ? "الاختيار" : "Choice"} ${i + 1}`} className={inputClass} />
                  </div>
                ))}
              </ActionForm>
            </div>
          )}
        </>
      )}

      <h2 className="pt-3 text-lg font-black">{ar ? "تسليمات الطلاب" : "Submissions"} ({assessment.submissions.length})</h2>
      {assessment.submissions.map((submission) => (
        <section key={submission.id} className={`${cardClass} space-y-3`}>
          <div className="flex flex-wrap justify-between gap-2">
            <strong>{submission.student.name}</strong>
            <span className="font-bold text-[#08736f]">
              {submission.score === null ? (ar ? "لسه ماتصححش" : "Not graded") : `${submission.score} / ${submission.total}`}
            </span>
          </div>
          {quiz && (
            <details>
              <summary className="cursor-pointer text-sm font-bold text-[#08736f]">
                {ar ? "عرض الإجابات" : "Show answers"} · {ar ? "الأخطاء" : "Mistakes"}: {submission.total - (submission.score ?? 0)}
              </summary>
              <ol className="mt-3 space-y-2">
                {assessment.questions.map((question, index) => {
                  const chosen = submission.answers[index];
                  const right = chosen === question.correctIndex;
                  return (
                    <li key={question.id} className={`rounded-xl p-3 text-sm ${right ? "bg-slate-50" : "border border-red-200 bg-red-50"}`}>
                      <p className="font-extrabold">{index + 1}. {question.text}</p>
                      <p className={`mt-1 font-bold ${right ? "text-emerald-700" : "text-red-600"}`}>
                        {right ? "✓" : "✗"} {ar ? "إجابة الطالب" : "Student answer"}: {question.options[chosen] ?? "—"}
                      </p>
                      {!right && <p className="mt-1 text-emerald-700">{ar ? "الإجابة الصح" : "Correct answer"}: {question.options[question.correctIndex]}</p>}
                    </li>
                  );
                })}
              </ol>
            </details>
          )}
          {!quiz && (
            <>
              <p className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3 text-sm leading-7">{submission.textAnswer}</p>
              <ActionForm action={gradeSubmissionAction} submit={ar ? "حفظ الدرجة" : "Save grade"}>
                {id}
                <input type="hidden" name="submissionId" value={submission.id} />
                <input name="score" type="number" required min={0} max={HOMEWORK_TOTAL} defaultValue={submission.score ?? ""} placeholder={`${ar ? "الدرجة من" : "Score out of"} ${HOMEWORK_TOTAL}`} className={inputClass} />
                <textarea name="feedback" maxLength={2000} rows={2} defaultValue={submission.feedback ?? ""} placeholder={ar ? "تعليق للطالب (اختياري)" : "Feedback (optional)"} className={inputClass} />
              </ActionForm>
            </>
          )}
        </section>
      ))}
    </PageShell>
  );
}
