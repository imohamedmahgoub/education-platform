"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../language-provider";
import { submitCourseReviewAction } from "@/lib/auth/course-review-actions";

type Review = { id: string; rating: number; comment: string | null; studentName: string; createdAt: string };
export default function CourseReviewSection({ courseId, reviews, average, count, canReview, existingRating }: {
  courseId: string; reviews: Review[]; average: number; count: number; canReview: boolean; existingRating: number | null;
}) {
  const router = useRouter();
  const [rating, setRating] = useState(existingRating ?? 5);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const { language } = useLanguage();
  const ar = language === "ar";
  async function submit() {
    setBusy(true); setStatus("");
    const result = await submitCourseReviewAction({ courseId, rating, comment });
    setBusy(false);
    setStatus(result.success ? (ar ? "تم حفظ تقييمك." : "Your review has been saved.") : (ar ? "تعذر حفظ التقييم. تأكد من تسجيلك في الكورس." : "Could not save the review. Make sure you are enrolled."));
    if (result.success) router.refresh();
  }
  return <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-black">{ar ? "تقييمات الطلاب" : "Student Reviews"}</h2>
        <p className="mt-1 text-sm text-slate-500">{count ? `★ ${average.toFixed(1)} / 5 · ${count} ${ar ? "تقييم" : "reviews"}` : (ar ? "لا توجد تقييمات حتى الآن" : "No reviews yet")}</p></div>
    </div>
    {canReview && <div className="mt-5 rounded-xl bg-slate-50 p-4">
      <h3 className="font-bold">{ar ? "قيّم الكورس" : "Rate this course"}</h3>
      <div className="my-3 flex gap-2" dir="ltr">{[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={`${n} stars`} onClick={()=>setRating(n)} className={`text-2xl ${n<=rating?"text-amber-400":"text-slate-300"}`}>★</button>)}</div>
      <textarea value={comment} onChange={e=>setComment(e.target.value)} maxLength={1500} rows={3} placeholder={ar ? "اكتب رأيك (اختياري)" : "Write your feedback (optional)"} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-teal-400"/>
      <button disabled={busy} onClick={submit} className="mt-3 rounded-xl bg-[#08736f] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy ? "..." : (ar ? "حفظ التقييم" : "Submit review")}</button>
      {status && <p role="status" className="mt-2 text-sm text-slate-600">{status}</p>}
    </div>}
    <div className="mt-5 space-y-4">{reviews.map(review=><article key={review.id} className="border-t border-slate-100 pt-4">
      <div className="flex items-center justify-between gap-3"><p className="font-bold">{review.studentName}</p><span className="text-amber-500" aria-label={`${review.rating} out of 5 stars`}>{ "★".repeat(review.rating)}<span className="text-slate-200">{"★".repeat(5-review.rating)}</span></span></div>
      {review.comment && <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{review.comment}</p>}
      <p className="mt-1 text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString(ar?"ar-EG-u-nu-latn":"en-US")}</p>
    </article>)}</div>
  </section>;
}
