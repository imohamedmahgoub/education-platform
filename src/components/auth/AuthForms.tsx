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
        <Link href="/login" className="font-bold text-[#155EEF]">
          {t.loginTitle}
        </Link>
      </p>
    </Shell>
  );
}

export function TeacherRegisterForm() {
  const { language } = useLanguage();
  const t = authText[language];
  const [state, action, pending] = useActionState<TeacherRegisterState, FormData>(
    teacherRegisterAction,
    {}
  );

  return (
    <Shell title={t.teacherRegisterTitle}>
      <form action={action} className="space-y-5">
        <ErrorBox message={state.error && t.errors[state.error]} />
        <label className={labelClass}>
          {t.name}
          <input name="name" type="text" autoComplete="name" required maxLength={80} className={inputClass} />
        </label>
        <label className={labelClass}>
          {t.email}
          <input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254} className={inputClass} />
        </label>
        <label className={labelClass}>
          {t.phone}
          <input name="phone" type="tel" dir="ltr" autoComplete="tel" required placeholder={t.phoneHint} className={inputClass} />
        </label>
        <label className={labelClass}>
          {t.password}
          <input name="password" type="password" dir="ltr" autoComplete="new-password" required minLength={8} maxLength={128} className={inputClass} />
          <span className="mt-1 block text-xs font-medium text-slate-400">{t.passwordHint}</span>
        </label>
        <button type="submit" disabled={pending} className="w-full rounded-xl bg-[#155EEF] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {pending ? t.pending : t.registerButton}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        {t.hasAccount}{" "}
        <Link href="/login" className="font-bold text-[#155EEF]">
          {t.loginTitle}
        </Link>
      </p>
    </Shell>
  );
}
