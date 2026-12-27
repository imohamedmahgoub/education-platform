"use client";

import Logo from "@/components/shared/Logo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/app/language-provider";
import { getLiveSessionEndAt } from "@/lib/live-sessions";

type SessionStatus = "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
type Session = {
  id: string; title: string; courseId: string; courseTitle: string; teacherName: string;
  startsAt: string; durationMinutes: number; status: SessionStatus; isEnrolled: boolean; meetingUrl: string | null;
};
type Props = { session: Session; initialNow: number; endAt: number };

const copy = {
  ar: {
    back: "كل المحاضرات", eyebrow: "قاعة المحاضرة المباشرة", scheduled: "المحاضرة لسه مبدأتش",
    live: "المحاضرة متاحة الآن", ended: "المحاضرة انتهت", cancelled: "المحاضرة اتلغت", cancelledDescription: "المدرس ألغى المحاضرة دي. تقدر ترجع لقائمة المحاضرات أو تفتح الكورس لمتابعة أي تحديثات.",
    waiting: "تقدر تدخل المحاضرة من هنا بمجرد ما يبدأ موعدها. سيب الصفحة مفتوحة أو ارجع لها وقت المحاضرة.",
    join: "ادخل المحاضرة الآن", notEnrolled: "لازم تشترك في الكورس الأول عشان تقدر تدخل المحاضرة.",
    course: "عرض الكورس", teacher: "المدرس", starts: "موعد البداية", duration: "مدة المحاضرة",
    minutes: "دقيقة", noLink: "رابط المحاضرة لسه مش متاح من المدرس. جرّب تاني قبل موعدها أو تواصل مع المدرس.",
    expired: "انتهى الوقت المحدد للمحاضرة، ولم يعد رابط الدخول متاحًا.",
    safeNote: "سيتم فتح منصة المحاضرة في نافذة جديدة. لو واجهت مشكلة في الدخول، ارجع إلى هذه الصفحة وتواصل مع المدرس.",
  },
  en: {
    back: "All live classes", eyebrow: "Live class room", scheduled: "This class hasn't started yet",
    live: "This class is available now", ended: "This class has ended", cancelled: "This class was cancelled", cancelledDescription: "The teacher cancelled this class. Return to the live classes list or open the course for updates.",
    waiting: "You can join from this page when the scheduled time begins. Keep this page open or return when the class starts.",
    join: "Join live class", notEnrolled: "Enroll in the course first to join this class.",
    course: "View course", teacher: "Teacher", starts: "Start time", duration: "Duration",
    minutes: "minutes", noLink: "The teacher hasn't added a meeting link yet. Please check again before the class or contact the teacher.",
    expired: "The scheduled class time has ended. The join link is no longer available.",
    safeNote: "The meeting provider will open in a new tab. If you have trouble joining, return here and contact the teacher.",
  },
};

export default function LiveSessionRoomContent({ session, initialNow, endAt }: Props) {
  const router = useRouter();
  const { language } = useLanguage();
  const t = copy[language];
  const isArabic = language === "ar";
  const [now, setNow] = useState(initialNow);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 5_000);
    const startDelay = new Date(session.startsAt).getTime() - initialNow;
    const endDelay = endAt - initialNow;
    const startRefresh = startDelay > 0 ? window.setTimeout(() => router.refresh(), startDelay) : null;
    const endRefresh = endDelay > 0 ? window.setTimeout(() => router.refresh(), endDelay) : null;
    return () => {
      window.clearInterval(interval);
      if (startRefresh) window.clearTimeout(startRefresh);
      if (endRefresh) window.clearTimeout(endRefresh);
    };
  }, [endAt, initialNow, router, session.startsAt]);

  const available = (session.status === "LIVE" || session.status === "SCHEDULED") && endAt > now;
  const inProgress = available && (session.status === "LIVE" || new Date(session.startsAt).getTime() <= now);
  const ended = session.status === "ENDED" || (session.status !== "CANCELLED" && endAt <= now);
  const cancelled = session.status === "CANCELLED";
  const canJoin = available && inProgress && session.isEnrolled && Boolean(session.meetingUrl);
  const startsAtLabel = useMemo(
    () => new Date(session.startsAt).toLocaleString(isArabic ? "ar-EG-u-nu-latn" : "en-US", { dateStyle: "full", timeStyle: "short" }),
    [session.startsAt, isArabic],
  );
  const statusTitle = cancelled ? t.cancelled : ended ? t.ended : inProgress ? t.live : t.scheduled;
  const statusDescription = cancelled
    ? t.cancelledDescription
    : ended
      ? t.expired
    : !session.isEnrolled
      ? t.notEnrolled
      : inProgress
        ? session.meetingUrl ? t.safeNote : t.noLink
        : t.waiting;

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#F6F8FB] pb-16 text-[#123534]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-20 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="text-2xl font-extrabold tracking-tight"><span className="flex items-center gap-2"><Logo className="h-9 w-9" /><span>Edu<span className="text-[#08736f]">Hub</span></span></span></Link>
          <Link href="/live-sessions" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold transition hover:border-teal-200 hover:bg-teal-50">{t.back}</Link>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 sm:pt-12">
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123534] via-[#08736f] to-[#176B86] p-6 text-white shadow-[0_18px_55px_rgba(8,115,111,0.16)] sm:p-10">
          <div className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-cyan-200/15 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-bold text-cyan-100">{t.eyebrow}</p>
            <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-4xl">{session.title}</h1>
            <p className="mt-3 text-sm text-white/75 sm:text-base">{session.courseTitle}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">{t.teacher}: <strong>{session.teacherName}</strong></span>
              <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">{t.duration}: <strong>{session.durationMinutes} {t.minutes}</strong></span>
            </div>
          </div>
        </section>
        <section className="mt-6 rounded-[24px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(20,33,61,0.05)] sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className={"rounded-full px-3 py-1.5 text-xs font-extrabold " + (cancelled || ended ? "bg-slate-100 text-slate-600" : inProgress ? "bg-emerald-50 text-emerald-700" : "bg-cyan-50 text-cyan-800")}>{statusTitle}</span>
            <span className="text-sm text-slate-500">{t.starts}: {startsAtLabel}</span>
          </div>
          <p className="mt-5 max-w-3xl text-sm leading-8 text-slate-600">{statusDescription}</p>
          {canJoin && session.meetingUrl && (
            <div className="mt-6">
              <a href={session.meetingUrl} target="_blank" rel="noopener noreferrer" onClick={(event) => {
                if (getLiveSessionEndAt(session) <= Date.now()) {
                  event.preventDefault();
                  setNow(Date.now());
                }
              }} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#08736f] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[#05504d]">
                {t.join} <span aria-hidden="true" className="ms-2">↗</span>
              </a>
            </div>
          )}
          {!session.isEnrolled && <p className="mt-5 text-sm font-semibold text-amber-700">{t.notEnrolled}</p>}
          <div className="mt-7 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <Link href={"/courses/" + session.courseId} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-[#123534] transition hover:border-teal-200 hover:bg-teal-50">{t.course}</Link>
            <Link href="/live-sessions" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-[#123534] transition hover:border-teal-200 hover:bg-teal-50">{t.back}</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
