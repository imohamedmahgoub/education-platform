"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/app/language-provider";
import {
  updateStudentProfileAction,
  type StudentProfileState,
} from "@/lib/auth/student-profile-actions";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-indigo-100";
const labelClass = "block text-sm font-bold text-primary";

export default function StudentProfileEditor({
  studentName,
  stage: initialStage,
  grade: initialGrade,
  system: initialSystem,
  track: initialTrack,
}: {
  studentName: string;
  stage: string;
  grade: number;
  system: string;
  track: string | null;
}) {
  const { language } = useLanguage();
  const router = useRouter();
  const isArabic = language === "ar";
  const [editing, setEditing] = useState(false);
  const [stage, setStage] = useState(initialStage.toUpperCase() as "PREPARATORY" | "SECONDARY");
  const [grade, setGrade] = useState(String(initialGrade));
  const [system, setSystem] = useState(initialSystem.toUpperCase() as "GENERAL" | "BACCALAUREATE");
  const [track, setTrack] = useState((initialTrack ?? "").toUpperCase());
  const [state, action, pending] = useActionState<StudentProfileState, FormData>(
    updateStudentProfileAction,
    {}
  );

  useEffect(() => {
    if (state.success) {
      setEditing(false);
      router.refresh();
    }
  }, [state.success, router]);

  useEffect(() => {
    setStage(initialStage.toUpperCase() as "PREPARATORY" | "SECONDARY");
    setGrade(String(initialGrade));
    setSystem(initialSystem.toUpperCase() as "GENERAL" | "BACCALAUREATE");
    setTrack((initialTrack ?? "").toUpperCase());
  }, [initialStage, initialGrade, initialSystem, initialTrack]);

  const isGradeTwo = stage === "SECONDARY" && grade === "2";
  const isGradeThree = stage === "SECONDARY" && grade === "3";
  const trackOptions =
    isGradeTwo && system === "BACCALAUREATE"
      ? [["MEDICINE", isArabic ? "الطب وعلوم الحياة" : "Medicine and Life Sciences"], ["ENGINEERING", isArabic ? "الهندسة وعلوم الحاسب" : "Engineering and Computer Science"], ["BUSINESS", isArabic ? "الأعمال" : "Business"], ["ARTS", isArabic ? "الآداب والفنون" : "Arts and Humanities"]]
      : isGradeThree
        ? [["SCIENCE", isArabic ? "علمي علوم" : "Science"], ["MATH", isArabic ? "علمي رياضة" : "Mathematics"], ["LITERATURE", isArabic ? "أدبي" : "Literature"]]
        : [["SCIENCE", isArabic ? "علمي علوم" : "Science"], ["LITERATURE", isArabic ? "أدبي" : "Literature"]];

  function changeStage(value: "PREPARATORY" | "SECONDARY") {
    setStage(value);
    setGrade("1");
    setSystem("GENERAL");
    setTrack("");
  }

  function changeGrade(value: string) {
    setGrade(value);
    if (stage === "SECONDARY" && value === "3") setTrack("SCIENCE");
    else if (stage === "SECONDARY" && value === "2") {
      setTrack(system === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE");
    } else setTrack("");
  }

  function changeSystem(value: "GENERAL" | "BACCALAUREATE") {
    setSystem(value);
    setTrack(value === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE");
  }

  const errors = {
    name: isArabic ? "اكتب اسمك من حرفين إلى 80 حرفًا." : "Enter a name between 2 and 80 characters.",
    stage: isArabic ? "اختار المرحلة الدراسية الصحيحة." : "Choose a valid stage.",
    grade: isArabic ? "اختار الصف الدراسي الصحيح." : "Choose a valid grade.",
    system: isArabic ? "اختار نظام الدراسة الصحيح." : "Choose a valid education system.",
    track: isArabic ? "اختار الشعبة المناسبة لصفك ونظامك." : "Choose a track that matches your grade and system.",
  };

  return (
    <section className="mt-4">
      <button
        type="button"
        onClick={() => setEditing((value) => !value)}
        className="inline-flex min-h-10 items-center rounded-xl border border-primary/15 bg-indigo-50 px-4 py-2 text-sm font-extrabold text-primary transition hover:bg-indigo-100"
      >
        {editing ? (isArabic ? "إلغاء التعديل" : "Cancel") : (isArabic ? "تعديل البيانات" : "Edit Profile")}
      </button>

      {editing && (
        <form action={action} className="mt-4 space-y-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          {state.error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{errors[state.error]}</p>}
          <label className={labelClass}>
            {isArabic ? "الاسم الكامل" : "Full name"}
            <input name="name" type="text" required minLength={2} maxLength={80} defaultValue={studentName} className={inputClass} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              {isArabic ? "المرحلة" : "Stage"}
              <select name="stage" value={stage} onChange={(event) => changeStage(event.target.value as "PREPARATORY" | "SECONDARY")} className={inputClass}>
                <option value="PREPARATORY">{isArabic ? "الإعدادية" : "Preparatory"}</option>
                <option value="SECONDARY">{isArabic ? "الثانوية" : "Secondary"}</option>
              </select>
            </label>
            <label className={labelClass}>
              {isArabic ? "الصف" : "Grade"}
              <select name="grade" value={grade} onChange={(event) => changeGrade(event.target.value)} className={inputClass}>
                {[1, 2, 3].map((value) => <option key={value} value={value}>{isArabic ? ["الأول", "الثاني", "الثالث"][value - 1] : ["First", "Second", "Third"][value - 1]}</option>)}
              </select>
            </label>
          </div>
          {isGradeTwo && (
            <label className={labelClass}>
              {isArabic ? "نظام الدراسة" : "Education system"}
              <select name="system" value={system} onChange={(event) => changeSystem(event.target.value as "GENERAL" | "BACCALAUREATE")} className={inputClass}>
                <option value="GENERAL">{isArabic ? "الثانوية العامة" : "General Secondary"}</option>
                <option value="BACCALAUREATE">{isArabic ? "البكالوريا المصرية" : "Egyptian Baccalaureate"}</option>
              </select>
            </label>
          )}
          {isGradeTwo || isGradeThree ? (
            <label className={labelClass}>
              {isArabic ? "الشعبة / المسار" : "Track"}
              <select name="track" value={track} onChange={(event) => setTrack(event.target.value)} className={inputClass}>
                {trackOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          ) : (
            <>
              <input type="hidden" name="system" value="GENERAL" />
              <input type="hidden" name="track" value="" />
            </>
          )}
          <button type="submit" disabled={pending} className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-extrabold text-white transition hover:bg-indigo-700 disabled:opacity-60">
            {pending ? (isArabic ? "جارٍ الحفظ..." : "Saving...") : (isArabic ? "حفظ التعديلات" : "Save changes")}
          </button>
        </form>
      )}
    </section>
  );
}
