"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/app/language-provider";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";

export const cardClass = "rounded-2xl border border-slate-200 bg-white p-5";
export const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm";

export default function PageShell({ back, backLabel, title, children }: { back: string; backLabel: string; title: string; children: ReactNode }) {
  const { language } = useLanguage();

  return (
    <main dir={language === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#F8FAFC] px-4 py-8 text-[#123534]">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link href={back} className="text-sm font-bold text-[#08736f]">{backLabel}</Link>
          <LanguageSwitcher compact />
        </div>
        <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
        {children}
      </div>
    </main>
  );
}
