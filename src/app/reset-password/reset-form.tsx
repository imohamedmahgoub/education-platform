"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useLanguage } from "@/app/language-provider";
import { resetPasswordAction } from "@/lib/auth/reset-actions";

export default function ResetForm({ token }: { token: string }) {
  const { language } = useLanguage();
  const t = (ar: string, en: string) => (language === "ar" ? ar : en);
  const [state, action, pending] = useActionState(resetPasswordAction, null);
  const errors = {
    password: t("كلمة السر قصيرة أو طويلة جداً.", "Password is too short or too long."),
    confirm: t("الكلمتين مش زي بعض.", "Passwords do not match."),
    link: t("اللينك انتهى أو اتستخدم. اطلب لينك جديد.", "This link expired or was used. Ask for a new one."),
  };

  return (
    <main className="auth-screen flex min-h-screen items-center justify-center px-4 py-10">
      <div className="auth-glass grid w-full max-w-md gap-4 p-8">
        <h1 className="text-center text-2xl font-black">{t("كلمة سر جديدة", "New password")}</h1>
        {token ? (
          <form action={action} className="grid gap-4">
            <input type="hidden" name="token" value={token} />
            {(["password", "confirm"] as const).map((name) => (
              <label key={name} className="grid gap-1 text-sm font-bold">
                {name === "password" ? t("كلمة السر الجديدة", "New password") : t("اكتبها تاني", "Repeat it")}
                <input name={name} type="password" required autoComplete="new-password" className="rounded-xl border p-3" />
              </label>
            ))}
            {state?.error && <p role="alert">{errors[state.error]}</p>}
            <button type="submit" disabled={pending} className="bg-teal-700 p-3 font-black text-white">{t("حفظ", "Save")}</button>
          </form>
        ) : (
          <p className="text-center">{t("كلّم إدارة المنصة، وهتبعتلك لينك تعمل بيه كلمة سر جديدة.", "Contact the platform admin to get a reset link.")}</p>
        )}
        <p className="text-center"><Link href="/login">{t("رجوع لتسجيل الدخول", "Back to login")}</Link></p>
      </div>
    </main>
  );
}
