"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import { useLanguage } from "@/app/language-provider";
import ActionForm from "@/components/shared/ActionForm";
import PageShell, { cardClass, inputClass } from "@/components/shared/PageShell";
import { createAssessmentAction, deleteAttachmentAction } from "@/lib/auth/assessment-actions";
import { MAX_ATTACHMENT_BYTES } from "@/lib/assessments";

type Course = {
  id: string;
  title: string;
  lessons: { id: string; title: string; attachments: { id: string; fileName: string; sizeBytes: number }[] }[];
  assessments: { id: string; title: string; kind: "QUIZ" | "HOMEWORK"; isPublished: boolean; _count: { submissions: number } }[];
};

function PdfUpload({ lessonId }: { lessonId: string }) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setError("");

    if (file.size > MAX_ATTACHMENT_BYTES) {
      setError(ar ? "الملف أكبر من 4 ميجابايت." : "The file is larger than 4 MB.");
      input.value = "";
      return;
    }

    setBusy(true);
    try {
      const body = new FormData();
      body.set("lessonId", lessonId);
      body.set("file", file);
      const response = await fetch("/api/attachments", { method: "POST", body });
      if (!response.ok) {
        const { error: code } = (await response.json().catch(() => ({}))) as { error?: string };
        setError(
          code === "not_pdf" ? (ar ? "الملف لازم يكون PDF." : "The file must be a PDF.")
            : code === "too_many" ? (ar ? "وصلت للحد الأقصى: 5 ملفات للدرس." : "Limit reached: 5 files per lesson.")
              : (ar ? "الرفع فشل، جرّب تاني." : "Upload failed, please try again."),
        );
      } else {
        router.refresh();
      }
    } catch {
      setError(ar ? "الرفع فشل، اتأكد من الإنترنت." : "Upload failed. Check your connection.");
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  return (
    <label className="block text-xs font-bold text-slate-500">
      {busy ? (ar ? "جاري الرفع..." : "Uploading...") : (ar ? "إضافة ملف PDF (حتى 4 ميجابايت)" : "Add a PDF (up to 4 MB)")}
      <input type="file" accept="application/pdf" disabled={busy} onChange={upload} className="tdrop" />
      {error && <span role="alert" className="mt-1 block text-red-600">{error}</span>}
    </label>
  );
}

export default function CourseMaterials({ course }: { course: Course }) {
  const { language } = useLanguage();
  const ar = language === "ar";

  function createForm(kind: "QUIZ" | "HOMEWORK") {
    const quiz = kind === "QUIZ";
    return (
      <details className={cardClass}>
        <summary className="cursor-pointer font-black">{quiz ? (ar ? "+ اختبار جديد" : "+ New quiz") : (ar ? "+ واجب جديد" : "+ New homework")}</summary>
        <ActionForm action={createAssessmentAction} submit={ar ? "إنشاء" : "Create"} className="mt-4 grid gap-3">
          <input type="hidden" name="courseId" value={course.id} />
          <input type="hidden" name="kind" value={kind} />
          <input name="title" required minLength={3} maxLength={120} placeholder={ar ? "العنوان" : "Title"} aria-label={ar ? "العنوان" : "Title"} className={inputClass} />
          <textarea name="instructions" required={!quiz} maxLength={3000} rows={3} placeholder={ar ? (quiz ? "تعليمات (اختياري)" : "المطلوب في الواجب") : (quiz ? "Instructions (optional)" : "Homework task")} className={inputClass} />
          <DeadlineInput ar={ar} />
        </ActionForm>
      </details>
    );
  }

  return (
    <PageShell back="/teacher" backLabel={ar ? "لوحة المدرس" : "Teacher Dashboard"} title={course.title}>
      <h2 className="text-lg font-black">{ar ? "ملفات الدروس" : "Lesson files"}</h2>
      {course.lessons.length === 0 && <p className={`${cardClass} text-sm text-slate-500`}>{ar ? "ضيف دروس من لوحة المدرس الأول." : "Add lessons from the dashboard first."}</p>}
      {course.lessons.map((lesson, index) => (
        <details key={lesson.id} className={`${cardClass} space-y-3`}>
          <summary className="cursor-pointer font-extrabold">📎 {index + 1}. {lesson.title}</summary>
          {lesson.attachments.map((file) => (
            <div key={file.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3">
              <a href={`/api/attachments/${file.id}`} className="min-w-0 break-all text-sm font-bold text-[#08736f]">📄 {file.fileName}</a>
              <ActionForm action={deleteAttachmentAction} submit={ar ? "حذف" : "Delete"} danger confirm={ar ? "تحذف الملف؟" : "Delete this file?"} className="flex items-center gap-2">
                <input type="hidden" name="attachmentId" value={file.id} />
              </ActionForm>
            </div>
          ))}
          <PdfUpload lessonId={lesson.id} />
        </details>
      ))}

      <h2 className="pt-3 text-lg font-black">{ar ? "الاختبارات والواجبات" : "Quizzes and homework"}</h2>
      {createForm("QUIZ")}
      {createForm("HOMEWORK")}
      {course.assessments.map((item) => (
        <Link key={item.id} href={`/teacher/courses/${course.id}/assessments/${item.id}`} className={`${cardClass} flex flex-wrap items-center justify-between gap-2`}>
          <span className="font-extrabold">{item.kind === "QUIZ" ? "📝" : "📒"} {item.title}</span>
          <span className="text-xs font-bold text-slate-500">
            {item.isPublished ? (ar ? "منشور" : "Published") : (ar ? "مسودة" : "Draft")} · {ar ? "التسليمات" : "Submissions"}: {item._count.submissions}
          </span>
        </Link>
      ))}
    </PageShell>
  );
}

// The browser turns local time into an exact moment, so the server's time zone doesn't matter
function DeadlineInput({ ar }: { ar: boolean }) {
  const [iso, setIso] = useState("");

  return (
    <label className="text-xs font-bold text-slate-500">
      {ar ? "آخر ميعاد للتسليم (اختياري)" : "Deadline (optional)"}
      <input type="datetime-local" onChange={(e) => setIso(e.target.value ? new Date(e.target.value).toISOString() : "")} className={`${inputClass} mt-1`} />
      <input type="hidden" name="dueAt" value={iso} />
    </label>
  );
}
