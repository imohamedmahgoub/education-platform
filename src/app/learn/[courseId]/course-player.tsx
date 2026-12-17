"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/app/language-provider";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Container } from "@/components/layout/Container";

type Lesson = {
  id: string;
  title: string;
  videoUrl: string | null;
  durationSeconds: number | null;
};

type Props = {
  course: {
    id: string;
    title: string;
    description: string;
    subjectAr: string;
    subjectEn: string;
    subjectIcon: string;
    teacherName: string;
    lessons: Lesson[];
  };
};

function getVideoSource(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return { type: "embed" as const, url: `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}` };
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const pathParts = parsed.pathname.split("/").filter(Boolean);
      const pathVideoId =
        ["shorts", "embed", "live"].includes(pathParts[0] ?? "")
          ? pathParts[1]
          : null;
      const videoId = parsed.searchParams.get("v") ?? pathVideoId;
      if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return { type: "embed" as const, url: `https://www.youtube-nocookie.com/embed/${videoId}` };
      }
    }

    if (host === "vimeo.com") {
      const videoId = parsed.pathname.split("/").filter(Boolean)[0];
      if (videoId && /^\d+$/.test(videoId)) {
        return { type: "embed" as const, url: `https://player.vimeo.com/video/${videoId}` };
      }
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(parsed.pathname + parsed.search)) {
      return { type: "file" as const, url: parsed.toString() };
    }

    return { type: "link" as const, url: parsed.toString() };
  } catch {
    return null;
  }
}

export default function CoursePlayer({ course }: Props) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [activeIndex, setActiveIndex] = useState(0);
  const activeLesson = course.lessons[activeIndex] ?? null;
  const video = useMemo(
    () => activeLesson?.videoUrl ? getVideoSource(activeLesson.videoUrl) : null,
    [activeLesson],
  );

  const labels = {
    back: isArabic ? "العودة إلى لوحة الطالب" : "Back to Student Dashboard",
    lessons: isArabic ? "محتوى الكورس" : "Course Content",
    lesson: isArabic ? "درس" : "Lesson",
    noLessons: isArabic ? "لسه المدرس مضافش دروس للكورس ده." : "The teacher has not added any lessons to this course yet.",
    noVideo: isArabic ? "مفيش فيديو مضاف للدرس ده حاليًا." : "No video has been added to this lesson yet.",
    unavailable: isArabic ? "مش قادرين نعرض الفيديو هنا. افتحه من الرابط الخارجي." : "This video cannot be played here. Open it using the external link.",
    openVideo: isArabic ? "فتح الفيديو" : "Open video",
    previous: isArabic ? "الدرس السابق" : "Previous lesson",
    next: isArabic ? "الدرس التالي" : "Next lesson",
    teacher: isArabic ? "المدرس" : "Teacher",
    duration: isArabic ? "دقيقة" : "min",
    course: isArabic ? "الكورس" : "Course",
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds || seconds <= 0) return null;
    return Math.max(1, Math.round(seconds / 60));
  };

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#F5F7FB] text-[#14213D]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <Container className="flex min-h-[72px] items-center justify-between gap-3">
          <Link href="/student" className="text-xl font-black tracking-tight text-primary">
            Edu<span className="text-secondary">Hub</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/student" className="hidden text-sm font-bold text-slate-600 hover:text-secondary sm:inline">{labels.back}</Link>
            <LanguageSwitcher compact />
          </div>
        </Container>
      </header>

      <Container className="py-6 sm:py-9">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-secondary">{course.subjectIcon} {isArabic ? course.subjectAr : course.subjectEn}</p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">{course.title}</h1>
            <p className="mt-2 text-sm text-slate-500">{labels.teacher}: {course.teacherName}</p>
          </div>
          <Link href="/student" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:border-secondary hover:text-secondary sm:hidden">{labels.back}</Link>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="min-w-0">
            <div className="overflow-hidden rounded-3xl bg-[#101B31] shadow-xl shadow-slate-900/10">
              <div className="aspect-video w-full">
                {!activeLesson ? (
                  <div className="flex h-full items-center justify-center px-6 text-center text-sm font-semibold text-slate-300">{labels.noLessons}</div>
                ) : !activeLesson.videoUrl || !video ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-slate-300">
                    <span className="text-5xl">🎬</span>
                    <p className="text-sm font-semibold">{labels.noVideo}</p>
                  </div>
                ) : video.type === "embed" ? (
                  <iframe
                    key={activeLesson.id}
                    src={video.url}
                    title={activeLesson.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : video.type === "file" ? (
                  <video key={activeLesson.id} className="h-full w-full" controls playsInline preload="metadata">
                    <source src={video.url} />
                  </video>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-slate-300">
                    <span className="text-5xl">↗</span>
                    <p className="text-sm font-semibold">{labels.unavailable}</p>
                    <a href={video.url} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-primary">{labels.openVideo}</a>
                  </div>
                )}
              </div>
            </div>

            {activeLesson && (
              <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
                <p className="text-xs font-extrabold text-secondary">{labels.lesson} {activeIndex + 1} / {course.lessons.length}</p>
                <h2 className="mt-2 text-xl font-black sm:text-2xl">{activeLesson.title}</h2>
                <p className="mt-2 text-xs font-semibold text-slate-500">
                  {formatDuration(activeLesson.durationSeconds) !== null
                    ? `${formatDuration(activeLesson.durationSeconds)} ${labels.duration}`
                    : (isArabic ? "مدة الفيديو غير متاحة" : "Video duration unavailable")}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <button type="button" disabled={activeIndex === 0} onClick={() => setActiveIndex((index) => Math.max(0, index - 1))} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:border-secondary hover:text-secondary disabled:cursor-not-allowed disabled:opacity-40">{labels.previous}</button>
                  <button type="button" disabled={activeIndex >= course.lessons.length - 1} onClick={() => setActiveIndex((index) => Math.min(course.lessons.length - 1, index + 1))} className="rounded-xl bg-secondary px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#008F8F] disabled:cursor-not-allowed disabled:opacity-40">{labels.next}</button>
                </div>
              </div>
            )}
          </section>

          <aside className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <p className="text-xs font-extrabold text-secondary">{labels.course}</p>
              <h2 className="mt-1 text-lg font-black">{labels.lessons}</h2>
              <p className="mt-1 text-xs text-slate-500">{course.lessons.length} {labels.lesson}</p>
            </div>
            {course.lessons.length === 0 ? (
              <p className="p-6 text-sm leading-7 text-slate-500">{labels.noLessons}</p>
            ) : (
              <ol className="max-h-[620px] divide-y divide-slate-100 overflow-y-auto">
                {course.lessons.map((lesson, index) => (
                  <li key={lesson.id}>
                    <button type="button" onClick={() => setActiveIndex(index)} aria-current={activeIndex === index ? "step" : undefined} className={`flex w-full items-start gap-3 px-5 py-4 text-start transition hover:bg-slate-50 ${activeIndex === index ? "bg-blue-50/80" : "bg-white"}`}>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${activeIndex === index ? "bg-secondary text-white" : "bg-slate-100 text-slate-500"}`}>{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm font-extrabold leading-6 ${activeIndex === index ? "text-secondary" : "text-primary"}`}>{lesson.title}</span>
                        <span className="mt-1 block text-[11px] text-slate-400">{formatDuration(lesson.durationSeconds) !== null ? `${formatDuration(lesson.durationSeconds)} ${labels.duration}` : (isArabic ? "المدة غير متاحة" : "Duration unavailable")}</span>
                      </span>
                      <span className="pt-1 text-slate-400" aria-hidden="true">{activeIndex === index ? "▶" : "○"}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        </div>
      </Container>
    </main>
  );
}
