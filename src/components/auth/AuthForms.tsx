"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useLanguage } from "@/app/language-provider";
import { authText } from "@/i18n/auth-text";
import {
  loginAction,
  registerAction,
  type AuthState,
} from "@/lib/auth/actions";
import {
  teacherRegisterAction,
  type TeacherRegisterState,
} from "@/lib/auth/teacher-actions";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#155EEF] focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-bold text-[#14213D]";

function Shell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { language } = useLanguage();

  return (
    <main
      dir={language === "ar" ? "rtl" : "ltr"}
      className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10 text-[#14213D]"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-7 shadow-xl shadow-blue-950/5 sm:p-9">
        <Link href="/" className="mb-6 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF] text-xl font-black text-white">
            E
          </span>
          <span className="text-xl font-extrabold">EduHub</span>
        </Link>
        <h1 className="mb-6 text-2xl font-black">{title}</h1>
        {children}
      </div>
    </main>
  );
}

function ErrorBox({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
    >
      {message}
    </p>
  );
}

export function LoginForm({
  redirectTo = "/",
  passwordResetComplete = false,
}: {
  redirectTo?: string;
  passwordResetComplete?: boolean;
}) {
  const { language } = useLanguage();
  const t = authText[language];
  const [state, action, pending] = useActionState<AuthState, FormData>(
    loginAction,
    {}
  );

  return (
    <Shell title={t.loginTitle}>
      {passwordResetComplete && (
        <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {language === "ar" ? "تم تغيير كلمة المرور بنجاح. تقدر تسجل الدخول دلوقتي." : "Your password has been reset. You can log in now."}
        </p>
      )}
      <form action={action} className="space-y-5">
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <ErrorBox message={state.error && t.errors[state.error]} />

        <label className={labelClass}>
          {t.identifier}
          <input
            name="identifier"
            type="text"
            dir="ltr"
            autoComplete="username"
            required
            defaultValue={state.values?.identifier}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {t.password}
          <input
            name="password"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </label>

        <div className="-mt-2 text-end">
          <Link href="/forgot-password" className="text-sm font-bold text-[#155EEF] hover:underline">
            {t.forgotPassword}
          </Link>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-[#155EEF] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? t.pending : t.loginButton}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t.noAccount}{" "}
        <Link href={`/register?redirectTo=${encodeURIComponent(redirectTo)}`} className="font-bold text-[#155EEF]">
          {t.registerTitle}
        </Link>
      </p>
    </Shell>
  );
}

export function RegisterForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    registerAction,
    {}
  );

  return (
    <RegisterFormFields
      key={JSON.stringify(state.values ?? {})}
      redirectTo={redirectTo}
      state={state}
      action={action}
      pending={pending}
    />
  );
}

function RegisterFormFields({
  redirectTo,
  state,
  action,
  pending,
}: {
  redirectTo: string;
  state: AuthState;
  action: (formData: FormData) => void;
  pending: boolean;
}) {
  const { language } = useLanguage();
  const t = authText[language];

  type Stage = "PREPARATORY" | "SECONDARY";
  type System = "GENERAL" | "BACCALAUREATE";

  const [stage, setStage] = useState<Stage>(
    (state.values?.stage as Stage) ?? "PREPARATORY"
  );
  const [grade, setGrade] = useState(state.values?.grade ?? "1");
  const [system, setSystem] = useState<System>(
    (state.values?.system as System) ?? "GENERAL"
  );
  const [track, setTrack] = useState(state.values?.track ?? "");

  const isGradeTwo = stage === "SECONDARY" && grade === "2";
  const isGradeThree = stage === "SECONDARY" && grade === "3";
  const showSystem = isGradeTwo;
  const showTrack = isGradeThree || isGradeTwo;

  const trackOptions =
    isGradeTwo && system === "BACCALAUREATE"
      ? [
          ["MEDICINE", t.medicine],
          ["ENGINEERING", t.engineering],
          ["BUSINESS", t.business],
          ["ARTS", t.arts],
        ]
      : isGradeThree
        ? [
            ["SCIENCE", t.science],
            ["MATH", t.math],
            ["LITERATURE", t.literature],
          ]
        : [
            ["SCIENCE", t.science],
            ["LITERATURE", t.literature],
          ];

  function changeStage(value: Stage) {
    setStage(value);
    setGrade("1");
    setSystem("GENERAL");
    setTrack("");
  }

  function changeGrade(value: string) {
    setGrade(value);
    if (stage === "SECONDARY" && value === "3") {
      setTrack("SCIENCE");
    } else if (stage === "SECONDARY" && value === "2") {
      setTrack(system === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE");
    } else {
      setTrack("");
    }
  }

  function changeSystem(value: System) {
    setSystem(value);
    setTrack(value === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE");
  }

  return (
    <Shell title={t.registerTitle}>
      <form action={action} className="space-y-5">
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <ErrorBox message={state.error && t.errors[state.error]} />

        <label className={labelClass}>
          {t.name}
          <input
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            defaultValue={state.values?.name}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {t.email}
          <input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254} defaultValue={state.values?.email} className={inputClass} />
        </label>

        <label className={labelClass}>
          {t.phone}
          <input name="phone" type="tel" dir="ltr" autoComplete="tel" required placeholder={t.phoneHint} defaultValue={state.values?.phone} className={inputClass} />
        </label>

        <label className={labelClass}>
          {t.password}
          <input
            name="password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            className={inputClass}
          />
          <span className="mt-1 block text-xs font-medium text-slate-400">
            {t.passwordHint}
          </span>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className={labelClass}>
            {t.stage}
            <select
              name="stage"
              value={stage}
              onChange={(event) => changeStage(event.target.value as Stage)}
              className={inputClass}
            >
              <option value="PREPARATORY">{t.preparatory}</option>
              <option value="SECONDARY">{t.secondary}</option>
            </select>
          </label>

          <label className={labelClass}>
            {t.grade}
            <select
              name="grade"
              value={grade}
              onChange={(event) => changeGrade(event.target.value)}
              className={inputClass}
            >
              {t.grades.map((label, index) => (
                <option key={label} value={index + 1}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {showSystem && (
          <label className={labelClass}>
            {t.system}
            <select
              name="system"
              value={system}
              onChange={(event) =>
                changeSystem(event.target.value as System)
              }
              className={inputClass}
            >
              <option value="GENERAL">{t.general}</option>
              <option value="BACCALAUREATE">{t.baccalaureate}</option>
            </select>
          </label>
        )}

        {showTrack ? (
          <label className={labelClass}>
            {t.track}
            <select
              name="track"
              value={track}
              onChange={(event) => setTrack(event.target.value)}
              className={inputClass}
            >
              {trackOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <>
            <input type="hidden" name="system" value="GENERAL" />
            <input type="hidden" name="track" value="" />
          </>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-[#155EEF] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? t.pending : t.registerButton}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t.hasAccount}{" "}
        <Link href={`/login?redirectTo=${encodeURIComponent(redirectTo)}`} className="font-bold text-[#155EEF]">
          {t.loginTitle}
        </Link>
      </p>

      <div className="mt-5 border-t border-slate-100 pt-5 text-center">
        <p className="mb-2 text-sm text-slate-500">
          {language === "ar" ? "هل أنت مدرس؟" : "Are you a teacher?"}
        </p>
        <Link
          href="/register/teacher"
          className="font-bold text-[#155EEF] hover:text-blue-700"
        >
          {language === "ar" ? "سجّل كمدرس" : "Register as a teacher"}
        </Link>
      </div>

    </Shell>
  );
}


const teacherText = {
  ar: {
    title: "إنشاء حساب مدرس",
    intro: "قدّم بياناتك وسيتم مراجعة طلبك قبل تفعيل حساب التدريس.",
    qualification: "المؤهل العلمي",
    experience: "سنوات الخبرة",
    bio: "نبذة تعريفية عنك",
    subjects: "المواد التي تدرّسها",
    submit: "إرسال طلب الانضمام",
    errors: {
      name: "اكتب اسمك بشكل صحيح.",
      email: "اكتب بريدًا إلكترونيًا صحيحًا.",
      phone: "اكتب رقم موبايل مصري صحيحًا.",
      password: "كلمة المرور يجب أن تكون من 8 إلى 128 حرفًا.",
      qualification: "اكتب مؤهلك العلمي.",
      experience: "سنوات الخبرة يجب أن تكون رقمًا من 0 إلى 60.",
      bio: "اكتب نبذة من 20 إلى 1000 حرف.",
      subjects: "اختر مادة واحدة على الأقل، وبحد أقصى 10 مواد.",
      taken: "هذا الحساب مسجل بالفعل. جرّب تسجيل الدخول.",
    },
  },
  en: {
    title: "Teacher Registration",
    intro: "Submit your details. Your application will be reviewed before teaching access is enabled.",
    qualification: "Academic qualification",
    experience: "Years of experience",
    bio: "Professional bio",
    subjects: "Subjects you teach",
    submit: "Submit application",
    errors: {
      name: "Enter a valid name.",
      email: "Enter a valid email address.",
      phone: "Enter a valid Egyptian mobile number.",
      password: "Password must be 8 to 128 characters.",
      qualification: "Enter your academic qualification.",
      experience: "Experience must be a number from 0 to 60.",
      bio: "Write a bio between 20 and 1000 characters.",
      subjects: "Choose at least one subject, up to 10.",
      taken: "This account already exists. Try logging in.",
    },
  },
} as const;

type TeacherSubjectOption = {
  id: string;
  nameAr: string;
  nameEn: string;
};

export function TeacherRegisterForm({
  subjects,
}: {
  subjects: TeacherSubjectOption[];
}) {
  const { language } = useLanguage();
  const t = teacherText[language];
  const [state, action, pending] = useActionState<TeacherRegisterState, FormData>(
    teacherRegisterAction,
    {}
  );

  return (
    <Shell title={t.title}>
      <p className="mb-6 text-sm leading-7 text-slate-500">{t.intro}</p>

      <form action={action} className="space-y-5">
        <ErrorBox message={state.error && t.errors[state.error]} />

        <label className={labelClass}>
          {authText[language].name}
          <input
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {authText[language].email}
          <input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254} className={inputClass} />
        </label>

        <label className={labelClass}>
          {authText[language].phone}
          <input name="phone" type="tel" dir="ltr" autoComplete="tel" required placeholder={authText[language].phoneHint} className={inputClass} />
        </label>

        <label className={labelClass}>
          {authText[language].password}
          <input
            name="password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {t.qualification}
          <input
            name="qualification"
            type="text"
            required
            minLength={2}
            maxLength={150}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {t.experience}
          <input
            name="experienceYears"
            type="number"
            min={0}
            max={60}
            step={1}
            required
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {t.bio}
          <textarea
            name="bio"
            required
            minLength={20}
            maxLength={1000}
            rows={4}
            className={inputClass}
          />
        </label>

        <fieldset className="space-y-3">
          <legend className={labelClass}>{t.subjects}</legend>
          {subjects.length === 0 ? (
            <p className="text-sm text-amber-700">
              {language === "ar"
                ? "لا توجد مواد متاحة حاليًا للتسجيل."
                : "There are currently no subjects available."}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {subjects.map((subject) => (
                <label
                  key={subject.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-semibold"
                >
                  <input
                    type="checkbox"
                    name="subjectIds"
                    value={subject.id}
                    className="h-4 w-4 accent-[#155EEF]"
                  />
                  {language === "ar" ? subject.nameAr : subject.nameEn}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <button
          type="submit"
          disabled={pending || subjects.length === 0}
          className="w-full rounded-xl bg-[#155EEF] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? authText[language].pending : t.submit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {authText[language].hasAccount}{" "}
        <Link href="/login" className="font-bold text-[#155EEF]">
          {authText[language].loginTitle}
        </Link>
      </p>
    </Shell>
  );
}
