"use client";

import { useLanguage } from "@/app/language-provider";
import ActionForm from "@/components/shared/ActionForm";
import PageShell, { cardClass, inputClass } from "@/components/shared/PageShell";
import { submitAssessmentAction } from "@/lib/auth/assessment-actions";

type Props = {
  courseId: string;
  assessment: {
    id: string;
    kind: "QUIZ" | "HOMEWORK";
    title: string;
    instructions: string | null;
    dueAt: string | null;
    closed: boolean;
    questions: { id: string; text: string; options: string[]; correctIndex: number | null }[];
  };
  submission: { answers: number[]; textAnswer: string | null; score: number | null; total: number; feedback: string | null; graded: boolean } | null;
};

export default function TakeAssessment({ courseId, assessment, submission }: Props) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const quiz = assessment.kind === "QUIZ";
  const canSubmit = !assessment.closed && (quiz ? !submission : !submission?.graded);
  const id = <input type="hidden" name="assessmentId" value={assessment.id} />;

  return (
    <PageShell back={`/learn/${courseId}`} backLabel={ar ? "الرجوع للكورس" : "Back to course"} title={assessment.title}>
      {assessment.instructions && <p className={`${cardClass} whitespace-pre-wrap text-sm leading-7`}>{assessment.instructions}</p>}
      {assessment.dueAt && (
        <p className="text-sm font-bold text-amber-700" suppressHydrationWarning>
          {ar ? "آخر ميعاد: " : "Deadline: "}
          {new Date(assessment.dueAt).toLocaleString(ar ? "ar-EG-u-nu-latn" : "en-US", { timeZone: "Africa/Cairo", dateStyle: "medium", timeStyle: "short" })}
        </p>
      )}

      {submission && (
        <section className={`${cardClass} text-center`} aria-live="polite">
          {submission.score === null ? (
            <p className="font-bold">{ar ? "تم التسليم، ومستني تصحيح المدرس." : "Submitted. Waiting for your teacher to grade it."}</p>
          ) : (
            <p className="text-3xl font-black text-[#08736f]" dir="ltr">{submission.score} / {submission.total}</p>
          )}
          {submission.feedback && <p className="mt-3 whitespace-pre-wrap text-sm leading-7">{submission.feedback}</p>}
        </section>
      )}

      {assessment.closed && !submission && <p className={`${cardClass} font-bold text-red-600`}>{ar ? "ميعاد التسليم خلص." : "The deadline has passed."}</p>}

      {quiz && submission && assessment.questions.map((question, index) => (
        <section key={question.id} className={`${cardClass} space-y-2`}>
          <h2 className="font-extrabold">{index + 1}. {question.text}</h2>
          <ul className="space-y-1 text-sm">
            {question.options.map((option, i) => {
              const right = i === question.correctIndex;
              const mine = i === submission.answers[index];
              return (
                <li key={i} className={right ? "font-bold text-emerald-700" : mine ? "font-bold text-red-600" : "text-slate-500"}>
                  {right ? "✓ " : mine ? "✗ " : "○ "}{option}{mine ? (ar ? " (إجابتك)" : " (your answer)") : ""}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {quiz && canSubmit && (
        <ActionForm action={submitAssessmentAction} submit={ar ? "تسليم الإجابات" : "Submit answers"} confirm={ar ? "هتسلّم؟ مفيش محاولة تانية." : "Submit? You only get one attempt."}>
          {id}
          {assessment.questions.map((question, index) => (
            <fieldset key={question.id} className={`${cardClass} space-y-2`}>
              <legend className="sr-only">{question.text}</legend>
              <p className="font-extrabold">{index + 1}. {question.text}</p>
              {question.options.map((option, i) => (
                <label key={i} className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                  <input type="radio" name={`q_${question.id}`} value={i} required />
                  {option}
                </label>
              ))}
            </fieldset>
          ))}
        </ActionForm>
      )}

      {!quiz && submission && <p className={`${cardClass} whitespace-pre-wrap break-words text-sm leading-7`}>{submission.textAnswer}</p>}
      {!quiz && canSubmit && (
        <ActionForm action={submitAssessmentAction} submit={submission ? (ar ? "تعديل الإجابة" : "Update answer") : (ar ? "تسليم الواجب" : "Submit homework")}>
          {id}
          <textarea name="textAnswer" required minLength={2} maxLength={10000} rows={8} defaultValue={submission?.textAnswer ?? ""} placeholder={ar ? "اكتب إجابتك هنا" : "Write your answer here"} className={inputClass} />
        </ActionForm>
      )}
    </PageShell>
  );
}
