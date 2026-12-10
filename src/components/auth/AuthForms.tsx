"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useLanguage } from "@/app/language-provider";
import { authText } from "@/i18n/auth-text";
import {
  loginAction,
  registerAction,
  type AuthState,
} from "@/lib/auth/actions";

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

export function LoginForm() {
  const { language } = useLanguage();
  const t = authText[language];
  const [state, action, pending] = useActionState<AuthState, FormData>(
    loginAction,
    {}
  );

  return (
    <Shell title={t.loginTitle}>
      <form action={action} className="space-y-5">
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
        <Link href="/register" className="font-bold text-[#155EEF]">
          {t.registerTitle}
        </Link>
      </p>
    </Shell>
  );
}

export function RegisterForm() {
  const { language } = useLanguage();
  const t = authText[language];
  const [state, action, pending] = useActionState<AuthState, FormData>(
    registerAction,
    {}
  );

  return (
    <Shell title={t.registerTitle}>
      <form action={action} className="space-y-5">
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
          {t.identifier}
          <input
            name="identifier"
            type="text"
            dir="ltr"
            autoComplete="username"
            required
            placeholder={t.identifierHint}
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
            <select name="stage" defaultValue="PREPARATORY" className={inputClass}>
              <option value="PREPARATORY">{t.preparatory}</option>
              <option value="SECONDARY">{t.secondary}</option>
            </select>
          </label>

          <label className={labelClass}>
            {t.grade}
            <select name="grade" defaultValue="1" className={inputClass}>
              {t.grades.map((label, index) => (
                <option key={label} value={index + 1}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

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
