"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../language-provider";
import { getLiveSessionEndAt } from "@/lib/live-sessions";

type LiveSession = {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  teacherName: string;
  startsAt: string;
  durationMinutes: number;
  isLive: boolean;
  isEnrolled: boolean;
  meetingUrl: string | null;
};

type Props = { sessions: LiveSession[] };
type Filter = "all" | "live" | "upcoming";

const translations = {
  ar: {
    title: "المحاضرات المباشرة",
    description: "كل المحاضرات الجارية والقادمة المناسبة لصفك الدراسي في مكان واحد.",
    back: "العودة للرئيسية",
    all: "كل المحاضرات",
    live: "مباشرة الآن",
    upcoming: "قادمة",
    emptyTitle: "مفيش محاضرات متاحة حاليًا",
    emptyDescription: "لما المدرسين يضيفوا محاضرات مناسبة لصفك هتظهر هنا.",
    course: "الكورس",
    teacher: "المدرس",
    duration: "دقيقة",
    join: "انضم للمحاضرة",
    enrolled: "أنت مشترك في الكورس",
    notEnrolled: "اشترك في الكورس عشان تقدر تنضم للمحاضرة",
    viewCourse: "عرض الكورس",
    liveNow: "مباشرة الآن",
    scheduled: "محاضرة قادمة",
  },
  en: {
    title: "Live Classes",
    description: "All ongoing and upcoming classes for your grade, gathered in one place.",
    back: "Back to home",
    all: "All classes",
    live: "Live now",
    upcoming: "Upcoming",
    emptyTitle: "No live classes available",
    emptyDescription: "Classes matching your grade will appear here when teachers schedule them.",
    course: "Course",
    teacher: "Teacher",
    duration: "minutes",
    join: "Join class",
    enrolled: "You are enrolled in this course",
    notEnrolled: "Enroll in the course to join this class",
    viewCourse: "View course",
    liveNow: "Live now",
    scheduled: "Upcoming class",
  },
};

export default function LiveSessionsContent({ sessions }: Props) {
  const { language } = useLanguage();
  const t = translations[language];
  const isArabic = language === "ar";
  const [filter, setFilter] = useState<Filter>("all");
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 15_000);
    return () => window.clearInterval(interval);
  }, []);
  const availableSessions = useMemo(() => sessions.filter((session) => getLiveSessionEndAt(session) > currentTime), [sessions, currentTime]);
  const counts = useMemo(() => ({
    all: availableSessions.length,
    live: availableSessions.filter((session) => session.isLive).length,
    upcoming: availableSessions.filter((session) => !session.isLive).length,
  }), [availableSessions]);
  const visibleSessions = availableSessions.filter((session) =>
    filter === "all" || (filter === "live" ? session.isLive : !session.isLive)
  );

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: t.all, count: counts.all },
    { value: "live", label: t.live, count: counts.live },
    { value: "upcoming", label: t.upcoming, count: counts.upcoming },
  ];

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#F6F8FB] pb-16 text-[#123534]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">
            Edu<span className="text-[#08736f]">Hub</span>
          </Link>
          <Link href="/student" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-[#123534] transition hover:border-teal-200 hover:bg-teal-50">
            {t.back}
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-9 sm:px-6 sm:pt-12 lg:px-8">
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123534] via-[#08736f] to-[#176B86] px-6 py-8 text-white shadow-[0_18px_55px_rgba(8,115,111,0.16)] sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -end-16 -top-24 h-64 w-64 rounded-full bg-cyan-200/15 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-bold text-cyan-100">EduHub</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">{t.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                <p className="text-2xl font-black">{counts.all}</p>
                <p className="mt-1 text-xs font-bold text-white/70">{t.all}</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                <p className="text-2xl font-black">{counts.live}</p>
                <p className="mt-1 text-xs font-bold text-white/70">{t.live}</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                <p className="text-2xl font-black">{counts.upcoming}</p>
                <p className="mt-1 text-xs font-bold text-white/70">{t.upcoming}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black sm:text-2xl">{t.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{t.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  aria-pressed={filter === item.value}
                  className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${filter === item.value ? "bg-[#08736f] text-white shadow-md shadow-teal-900/10" : "border border-slate-200 bg-white text-slate-600 hover:border-teal-200 hover:text-[#08736f]"}`}
                >
                  {item.label} <span className="ms-1 opacity-75">({item.count})</span>
                </button>
              ))}
            </div>
          </div>

          {visibleSessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-3xl">▣</div>
              <h3 className="mt-5 text-lg font-extrabold">{t.emptyTitle}</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-slate-500">{t.emptyDescription}</p>
              <Link href="/courses" className="mt-5 inline-flex rounded-xl bg-[#08736f] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#05504d]">{t.viewCourse}</Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visibleSessions.map((session) => (
                <article key={session.id} className="relative flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_6px_24px_rgba(20,33,61,0.045)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(20,33,61,0.09)]">
                  <Link href={"/live-sessions/" + session.id} aria-label={session.title} className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-300" />
                  <div className="pointer-events-none relative z-10 flex h-full flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate text-xs font-extrabold text-[#08736f]">{session.courseTitle}</span>
                    <span className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-extrabold ${session.isLive ? "bg-red-50 text-red-600" : "bg-cyan-50 text-cyan-800"}`}>
                      {session.isLive ? `● ${t.liveNow}` : t.scheduled}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-black leading-7">{session.title}</h3>
                  <div className="mt-4 space-y-2 text-sm text-slate-500">
                    <p>{t.teacher}: <strong className="text-[#123534]">{session.teacherName}</strong></p>
                    <p>{new Date(session.startsAt).toLocaleString(isArabic ? "ar-EG" : "en-US", { dateStyle: "full", timeStyle: "short" })}</p>
                    <p>{session.durationMinutes} {t.duration}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5 mt-5">
                    {session.meetingUrl && getLiveSessionEndAt(session) > Date.now() ? (
                      <a href={session.meetingUrl} onClick={(event) => { if (getLiveSessionEndAt(session) <= Date.now()) { event.preventDefault(); setCurrentTime(Date.now()); } }} target="_blank" rel="noopener noreferrer" className="pointer-events-auto relative z-20 inline-flex min-h-11 items-center rounded-xl bg-[#08736f] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#05504d]">{t.join}</a>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">{session.isEnrolled ? t.enrolled : t.notEnrolled}</span>
                    )}
                    <Link href={`/courses/${session.courseId}`} className="pointer-events-auto relative z-20 inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-[#123534] transition hover:border-teal-200 hover:bg-teal-50">{t.viewCourse}</Link>
                  </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
