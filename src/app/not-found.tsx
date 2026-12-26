"use client";

import Link from "next/link";
import { useLanguage } from "./language-provider";

export default function NotFound() {
  const { language } = useLanguage();
  const ar = language === "ar";

  return (
    <main dir={ar ? "rtl" : "ltr"} className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="text-5xl" aria-hidden="true">🔎</div>
        <h1 className="mt-5 text-2xl font-black text-[#123534]">{ar ? "الصفحة مش موجودة" : "Page not found"}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          {ar ? "الرابط ده غلط، أو المحتوى اتشال، أو مش متاح لحسابك." : "The link is wrong, the content was removed, or it isn't available to your account."}
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-xl bg-[#08736f] px-6 py-3 text-sm font-extrabold text-white">
          {ar ? "العودة للرئيسية" : "Back to home"}
        </Link>
      </div>
    </main>
  );
}
