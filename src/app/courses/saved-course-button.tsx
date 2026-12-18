"use client";

import { toggleSavedCourseAction } from "@/lib/auth/student-wishlist-actions";

type Props = {
  courseId: string;
  isSaved: boolean;
  returnTo?: string;
  compact?: boolean;
  isArabic?: boolean;
};

export function SavedCourseButton({
  courseId,
  isSaved,
  returnTo = "/courses",
  compact = false,
  isArabic = true,
}: Props) {
  return (
    <form action={toggleSavedCourseAction} className={compact ? "inline-flex" : "w-full"}>
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <button
        type="submit"
        aria-pressed={isSaved}
        className={compact
          ? "inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white/95 px-3 text-sm font-bold text-[#172554] shadow-sm transition hover:border-rose-200 hover:text-rose-700"
          : "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#172554] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"}
      >
        {isSaved ? "♥" : "♡"}{" "}
        {isArabic
          ? isSaved ? "إزالة من المحفوظات" : "حفظ الكورس"
          : isSaved ? "Remove from saved" : "Save course"}
      </button>
    </form>
  );
}
