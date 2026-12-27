"use client";

import { ThemeToggle } from "@/components/shared/ThemeToggle";

export function GlobalThemeToggle() {
  return (
    <div className="theme-fab fixed bottom-5 start-5 z-[10000] rounded-2xl bg-white/80 p-1 shadow-lg backdrop-blur-md dark:bg-slate-900/80">
      <ThemeToggle />
    </div>
  );
}
