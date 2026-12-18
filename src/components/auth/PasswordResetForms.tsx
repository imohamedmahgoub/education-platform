"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useLanguage } from "@/app/language-provider";
import {
  requestPasswordResetAction,
  resetPasswordAction,
  type PasswordResetRequestState,
  type PasswordResetState,
} from "@/lib/auth/password-reset-actions";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#155EEF] focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-bold text-[#14213D]";

function AuthShell({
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
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF] text-xl font-black text-white">E</span>
          <span className="text-xl font-extrabold">EduHub</span>
        </Link>
        <h1 className="mb-3 text-2xl font-black">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export function PasswordResetRequestForm() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [state, action, pending] = useActionState<PasswordResetRequestState, FormData>(
    requestPasswordResetAction,
    {}
  );

  return (
    <AuthShell title={isArabic ? "نسيت كلمة المرور؟" : "Forgot your password?"}>
      <p className="mb-6 text-sm leading-6 text-slate-500">
        {isArabic
          ? "اكتب البريد الإلكتروني المرتبط بحسابك. لو الحساب موجود، هنسجل طلب الاستعادة وتقدر الإدارة تتابعه."
          : "Enter the email address associated with your account. If it exists, your reset request will be recorded for the admin team."}
      </p>
      {state.error === "email" && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {isArabic ? "اكتب بريد إلكتروني صحيح." : "Enter a valid email address."}
        </p>
      )}
      {state.success && (
        <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {state.deliveryConfigured === false
            ? (isArabic
                ? "تم تسجيل طلبك بنجاح. فريق الإدارة هيقدر يشوف بيانات التواصل ويتابع الطلب. إرسال رابط التغيير بالبريد هيتفعّل بعد إعداد خدمة البريد."
                : "Your request has been recorded. The admin team can review your contact details. Email reset links will be enabled after email delivery is configured.")
            : (isArabic
                ? "لو البريد مرتبط بحساب، هيوصلك رابط إعادة التعيين. راجع صندوق الوارد والرسائل غير المرغوب فيها."
                : "If an account is associated with that email, a reset link will arrive shortly. Check your inbox and spam folder.")}
        </p>
      )}
      <form action={action} className="space-y-5">
        <input type="hidden" name="language" value={language} />
        <label className={labelClass}>
          {isArabic ? "البريد الإلكتروني" : "Email address"}
          <input
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            required
            maxLength={254}
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-[#155EEF] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {pending
            ? (isArabic ? "جارٍ إرسال الطلب..." : "Submitting...")
            : (isArabic ? "إرسال طلب استعادة كلمة المرور" : "Submit password reset request")}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/login" className="font-bold text-[#155EEF]">
          {isArabic ? "العودة لتسجيل الدخول" : "Back to login"}
        </Link>
      </p>
    </AuthShell>
  );
}

export function PasswordResetForm({ token }: { token: string }) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [state, action, pending] = useActionState<PasswordResetState, FormData>(
    resetPasswordAction,
    {}
  );
  const invalidToken = !/^[A-Za-z0-9_-]{43}$/.test(token) || state.error === "invalid";

  return (
    <AuthShell title={isArabic ? "تعيين كلمة مرور جديدة" : "Set a new password"}>
      {invalidToken ? (
        <>
          <p role="alert" className="mb-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {isArabic
              ? "رابط إعادة التعيين غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا."
              : "This reset link is invalid or has expired. Request a new one."}
          </p>
          <Link href="/forgot-password" className="font-bold text-[#155EEF]">
            {isArabic ? "طلب رابط جديد" : "Request a new link"}
          </Link>
        </>
      ) : (
        <>
          <p className="mb-6 text-sm leading-6 text-slate-500">
            {isArabic ? "اختار كلمة مرور جديدة من 8 أحرف على الأقل." : "Choose a new password with at least 8 characters."}
          </p>
          {state.error === "password" && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {isArabic ? "كلمة المرور لازم تكون من 8 إلى 128 حرفًا." : "Password must be 8 to 128 characters."}
            </p>
          )}
          {state.error === "mismatch" && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {isArabic ? "كلمتا المرور غير متطابقتين." : "The passwords do not match."}
            </p>
          )}
          <form action={action} className="space-y-5">
            <input type="hidden" name="token" value={token} />
            <label className={labelClass}>
              {isArabic ? "كلمة المرور الجديدة" : "New password"}
              <input name="password" type="password" dir="ltr" autoComplete="new-password" required minLength={8} maxLength={128} className={inputClass} />
            </label>
            <label className={labelClass}>
              {isArabic ? "تأكيد كلمة المرور" : "Confirm password"}
              <input name="confirmPassword" type="password" dir="ltr" autoComplete="new-password" required minLength={8} maxLength={128} className={inputClass} />
            </label>
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-[#155EEF] px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {pending
                ? (isArabic ? "جارٍ الحفظ..." : "Saving...")
                : (isArabic ? "حفظ كلمة المرور الجديدة" : "Save new password")}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
