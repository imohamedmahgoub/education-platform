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
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#08736f] focus:ring-2 focus:ring-teal-100";
const labelClass = "block text-sm font-bold text-[#123534]";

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
      className="auth-screen flex min-h-screen items-center justify-center px-4 py-10"
    >
      <div className="auth-glass w-full max-w-md p-7 sm:p-10">
        <Link href="/" className="mb-6 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#08736f] text-xl font-black text-white">
            E
          </span>
          <span className="text-xl font-extrabold">EduHub</span>
        </Link>
        <h1 className="text-center text-4xl font-black">{title}</h1>
        <p className="mb-8 mt-2 text-center text-sm">
          {language === "ar" ? "أهلاً بيك في EduHub، كمّل رحلتك التعليمية." : "Welcome to EduHub. Continue your learning."}
        </p>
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

export function LoginForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const { language } = useLanguage();
  const t = authText[language];
  const [state, action, pending] = useActionState<AuthState, FormData>(
    loginAction,
    {}
  );

  const [showPassword, setShowPassword] = useState(false);

  return (
    <Shell title={t.loginTitle}>
      <form action={action} className="space-y-5">
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <ErrorBox message={state.error && t.errors[state.error]} />

        <label className={labelClass}>
          {t.identifier}
          <span className="auth-field">
          <svg aria-hidden="true" className="auth-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 100-10 5 5 0 000 10zm-9 9c0-8 18-8 18 0z" /></svg>
          <input
            name="identifier"
            type="text"
            dir="ltr"
            autoComplete="username"
            required
            defaultValue={state.values?.identifier}
            className={inputClass}
          />
          </span>
        </label>

        <label className={labelClass}>
          {t.password}
          <span className="auth-field" dir="ltr">
          <svg aria-hidden="true" className="auth-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M6 10V8a6 6 0 1112 0v2h1v12H5V10zm2 0h8V8a4 4 0 00-8 0z" /></svg>
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            dir="ltr"
            autoComplete="current-password"
            required
            className={inputClass}
          />
          <button
            type="button"
            className="auth-eye"
            aria-pressed={showPassword}
            aria-label={language === "ar" ? "إظهار كلمة السر" : "Show password"}
            onClick={() => setShowPassword((v) => !v)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {!showPassword && <path d="M4 4l16 16" />}
            </svg>
          </button>
          </span>
        </label>
        <p className="text-sm"><Link href="/reset-password" className="font-bold text-[#08736f]">{language === "ar" ? "نسيت كلمة السر؟" : "Forgot your password?"}</Link></p>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-[#08736f] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? t.pending : t.loginButton}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t.noAccount}{" "}
        <Link href={`/register?redirectTo=${encodeURIComponent(redirectTo)}`} className="font-bold text-[#08736f]">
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
  const [track, setTrack] = useState(state.values?.track ?? (state.values?.stage === "SECONDARY" && state.values?.grade === "1" ? "ALL" : ""));

  const isGradeTwo = stage === "SECONDARY" && grade === "2";
  const isGradeThree = stage === "SECONDARY" && grade === "3";
  const showSystem = stage === "SECONDARY";
  const showTrack = stage === "SECONDARY";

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
        : isGradeTwo
          ? [
              ["SCIENCE", t.science],
              ["MATH", t.math],
              ["LITERATURE", t.literature],
            ]
          : [["ALL", t.commonTrack]];

  function changeStage(value: Stage) {
    setStage(value);
    setGrade("1");
    setSystem("GENERAL");
    setTrack(value === "SECONDARY" ? "ALL" : "");
  }

  function changeGrade(value: string) {
    setGrade(value);
    if (stage === "SECONDARY" && value === "1") {
      setSystem("GENERAL");
      setTrack("ALL");
    } else if (stage === "SECONDARY" && value === "3") {
      setSystem("GENERAL");
      setTrack("SCIENCE");
    } else if (stage === "SECONDARY" && value === "2") {
      setTrack(system === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE");
    } else {
      setTrack("");
    }
  }

  function changeSystem(value: System) {
    setSystem(value);
    setTrack(isGradeTwo ? (value === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE") : "ALL");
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
          <input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254}
            placeholder="name@example.com" defaultValue={state.values?.email} className={inputClass} />
        </label>
        <label className={labelClass}>
          {t.phone}
          <input name="phone" type="tel" dir="ltr" inputMode="tel" autoComplete="tel" required
            placeholder={t.phoneHint} defaultValue={state.values?.phone} className={inputClass} />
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              {grade !== "3" && <option value="BACCALAUREATE">{t.baccalaureate}</option>}
            </select>
          </label>
        )}

        {showTrack ? (
          <label className={labelClass}>
            {t.track}
            <select
              name="track"
              value={track}
              disabled={isGradeThree && system !== "GENERAL"}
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
          className="w-full rounded-xl bg-[#08736f] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? t.pending : t.registerButton}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {t.hasAccount}{" "}
        <Link href={`/login?redirectTo=${encodeURIComponent(redirectTo)}`} className="font-bold text-[#08736f]">
          {t.loginTitle}
        </Link>
      </p>

      <div className="mt-5 border-t border-slate-100 pt-5 text-center">
        <p className="mb-2 text-sm text-slate-500">
          {language === "ar" ? "هل أنت مدرس؟" : "Are you a teacher?"}
        </p>
        <Link
          href="/register/teacher"
          className="font-bold text-[#08736f] hover:text-teal-800"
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
            defaultValue={state.values?.name}
            className={inputClass}
          />
        </label>

        <label className={labelClass}>
          {authText[language].email}
          <input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254}
            placeholder="name@example.com" defaultValue={state.values?.email} className={inputClass} />
        </label>
        <label className={labelClass}>
          {authText[language].phone}
          <input name="phone" type="tel" dir="ltr" inputMode="tel" autoComplete="tel" required
            placeholder={authText[language].phoneHint} defaultValue={state.values?.phone} className={inputClass} />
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
            defaultValue={state.values?.qualification}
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
            defaultValue={state.values?.experienceYears}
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
            defaultValue={state.values?.bio}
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
                    defaultChecked={state.values?.subjectIds?.includes(subject.id)}
                    className="h-4 w-4 accent-[#08736f]"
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
          className="w-full rounded-xl bg-[#08736f] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? authText[language].pending : t.submit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {authText[language].hasAccount}{" "}
        <Link href="/login" className="font-bold text-[#08736f]">
          {authText[language].loginTitle}
        </Link>
      </p>
    </Shell>
  );
}
