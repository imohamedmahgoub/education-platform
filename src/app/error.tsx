"use client";

import { startTransition, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "./language-provider";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const { language } = useLanguage();
  const ar = language === "ar";

  useEffect(() => {
    console.error(error);
  }, [error]);

  // Fetch the server data again, then re-render this part of the page
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <main dir={ar ? "rtl" : "ltr"} className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="text-5xl" aria-hidden="true">🛠️</div>
        <h1 className="mt-5 text-2xl font-black text-[#123534]">{ar ? "حصلت مشكلة مؤقتة" : "Something went wrong"}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          {ar
            ? "مش قادرين نحمّل الصفحة دلوقتي. اتأكد من الإنترنت وجرّب تاني بعد شوية."
            : "We can't load this page right now. Check your connection and try again in a moment."}
        </p>
        {error.digest && <p className="mt-2 text-xs text-slate-400">{ar ? "رقم الخطأ" : "Error code"}: {error.digest}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={retry} className="rounded-xl bg-[#08736f] px-6 py-3 text-sm font-extrabold text-white">
            {ar ? "حاول تاني" : "Try again"}
          </button>
          <Link href="/" className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-[#123534]">
            {ar ? "الرئيسية" : "Home"}
          </Link>
        </div>
      </div>
    </main>
  );
}
