"use client";

import Logo from "@/components/shared/Logo";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLanguage } from "./language-provider";
import { getLiveSessionEndAt } from "@/lib/live-sessions";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Container } from "@/components/layout/Container";

type Subject = {
  slug: string;
  ar: string;
  en: string;
  icon: string;
};

type Course = {
  id: string;
  title: string;
  description: string;
  subjectNameAr: string;
  subjectNameEn: string;
  subjectIcon: string;
  teacherName: string;
  lessonCount: number;
};

type Teacher = {
  id: string;
  name: string;
  bio: string;
  avatarUrl: string | null;
  subjects: { ar: string; en: string }[];
};

type Session = {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  teacherName: string;
  startsAt: string;
  durationMinutes: number;
  isLive: boolean;
};

type Props = {
  name: string;
  stage: "preparatory" | "secondary";
  grade: number;
  system: string;
  track: string | null;
  subjects: Subject[];
  courses: Course[];
  teachers: Teacher[];
  sessions: Session[];
  onLogout: () => Promise<void>;
};

const translations = {
  ar: {
    home: "الرئيسية",
    subjects: "موادي الدراسية",
    courses: "الكورسات",
    logout: "تسجيل الخروج",
    welcome: "أهلاً بيك في مساحتك التعليمية",
    subtitle: "كل اللي محتاجه في رحلتك الدراسية، متجمع ليك في مكان واحد.",
    preparatory: "المرحلة الإعدادية",
    secondary: "المرحلة الثانوية",
    grade: "الصف",
    first: "الأول",
    second: "الثاني",
    third: "الثالث",
    general: "الثانوية العامة",
    baccalaureate: "البكالوريا المصرية",
    tracks: {
      science: "علمي علوم",
      math: "علمي رياضة",
      literature: "أدبي",
      medicine: "الطب وعلوم الحياة",
      engineering: "الهندسة وعلوم الحاسب",
      business: "الأعمال",
      arts: "الآداب والفنون",
    },
    mySubjects: "موادك الدراسية",
    subjectsDescription: "المواد المقررة عليك حسب صفك ونظام دراستك.",
    noSubjects: "مفيش مواد مسجلة في المنهج الخاص ببياناتك حاليًا.",
    main: "أساسية",
    pass: "نجاح ورسوب",
    activity: "نشاط",
    allSubjects: "كل المواد",
    recommendedCourses: "كورسات مناسبة لصفك",
    coursesDescription: "كورسات منشورة ومناسبة لمرحلتك وصفك الدراسي.",
    noCourses: "مفيش كورسات متاحة لصفك حاليًا. تابعنا، هنضيف محتوى جديد قريبًا.",
    lessons: "درس",
    teacher: "المدرس",
    exploreCourses: "استكشف الكورسات",
    teachersTitle: "مدرسين مناسبين لمرحلتك",
    teachersDescription: "مدرسون معتمدون مرتبطون بموادك الدراسية وكورسات صفك.",
    noTeachers: "لا يوجد مدرسون معتمدون متاحون لموادك حاليًا.",
    browseTeachers: "استكشف كل المدرسين",
    upcoming: "المحاضرات المباشرة",
    upcomingDescription: "المحاضرات الجارية والقادمة في الكورسات المناسبة لصفك.",
    noSessions: "مفيش محاضرات مباشرة متاحة لصفك حاليًا.",
    liveNow: "مباشرة الآن",
    join: "انضم للمحاضرة",
    viewAllSessions: "عرض كل المحاضرات",
    sessionsCount: "محاضرة متاحة",
    liveCount: "مباشرة الآن",
    openSessions: "استكشف المحاضرات",
    noSessionPreview: "تابع جدول المحاضرات القادمة والمباشرة من هنا.",
  },
  en: {
    home: "Home",
    subjects: "My Subjects",
    courses: "Courses",
    logout: "Log out",
    welcome: "Welcome to your learning space",
    subtitle: "Everything you need for your learning journey, all in one place.",
    preparatory: "Preparatory Stage",
    secondary: "Secondary Stage",
    grade: "Grade",
    first: "First",
    second: "Second",
    third: "Third",
    general: "General Secondary",
    baccalaureate: "Egyptian Baccalaureate",
    tracks: {
      science: "Science",
      math: "Mathematics",
      literature: "Literature",
      medicine: "Medicine and Life Sciences",
      engineering: "Engineering and Computer Science",
      business: "Business",
      arts: "Arts and Humanities",
    },
    mySubjects: "Your School Subjects",
    subjectsDescription: "Subjects assigned to your grade and education system.",
    noSubjects: "No subjects are currently available for your academic profile.",
    main: "Main",
    pass: "Pass / Fail",
    activity: "Activity",
    allSubjects: "All subjects",
    recommendedCourses: "Courses for your grade",
    coursesDescription: "Published courses matching your educational stage and grade.",
    noCourses: "There are no courses available for your grade yet. Check back soon.",
    lessons: "lessons",
    teacher: "Teacher",
    exploreCourses: "Explore courses",
    teachersTitle: "Teachers for Your Grade",
    teachersDescription: "Approved teachers connected to your subjects and grade-level courses.",
    noTeachers: "No approved teachers are currently available for your subjects.",
    browseTeachers: "Browse All Teachers",
    upcoming: "Live Classes",
    upcomingDescription: "Ongoing and upcoming live classes for courses matching your grade.",
    noSessions: "There are no live classes available for your grade right now.",
    liveNow: "Live Now",
    join: "Join Class",
    viewAllSessions: "View all classes",
    sessionsCount: "available classes",
    liveCount: "Live now",
    openSessions: "Explore live classes",
    noSessionPreview: "Browse the full schedule of live and upcoming classes.",
  },
};

export default function StudentHomeContent({
  name,
  stage,
  grade,
  system,
  track,
  subjects,
  courses,
  teachers,
  sessions,
  onLogout,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 15_000);
    return () => window.clearInterval(interval);
  }, []);
  const activeSessions = sessions.filter((session) => getLiveSessionEndAt(session) > currentTime);
  const isArabic = language === "ar";

  const gradeLabels = [t.first, t.second, t.third];
  const stageLabel = stage === "preparatory" ? t.preparatory : t.secondary;
  const systemLabel =
    system === "baccalaureate" ? t.baccalaureate : t.general;
  const trackLabel = track
    ? t.tracks[track as keyof typeof t.tracks] ?? track
    : null;

  return (
    <main data-role-theme="student" dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-background pb-16">
      <header className="border-b border-slate-200 bg-white">
        <Container className="flex min-h-20 items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-[#123534]">
            <span className="flex items-center gap-2"><Logo className="h-9 w-9" /><span>Edu<span className="text-[#08736f]">Hub</span></span></span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <Link href="/" className="transition hover:text-[#08736f]">{t.home}</Link>
            <Link href="/subjects" className="transition hover:text-[#08736f]">{t.subjects}</Link>
            <Link href="/courses" className="transition hover:text-[#08736f]">{t.courses}</Link>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <form action={onLogout}>
              <button className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-[#123534] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                {t.logout}
              </button>
            </form>
          </div>
        </Container>
      </header>

      <Container className="pt-8 sm:pt-12">
        <section className="dashboard-entrance relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#123534] via-[#08736f] to-[#247FC7] px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-0 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="relative">
            <p className="mb-3 text-sm font-bold text-cyan-200">{t.welcome}</p>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
              {isArabic ? `أهلاً ${name} 👋` : `Hello, ${name} 👋`}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80 sm:text-base">
              {t.subtitle}
            </p>

            <Link
              href="/student"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#08736f] shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-teal-50"
            >
              <span aria-hidden="true">▣</span>
              {isArabic ? "لوحة تحكم الطالب" : "Student Dashboard"}
              <span aria-hidden="true">{isArabic ? "←" : "→"}</span>
            </Link>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
                🎓 {stageLabel}
              </span>
              <span className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
                {t.grade}: {gradeLabels[grade - 1] ?? grade}
              </span>
              {stage === "secondary" && (
                <>
                  <span className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
                    {systemLabel}
                  </span>
                  {trackLabel && (
                    <span className="rounded-xl bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
                      {trackLabel}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        <section id="my-subjects" className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#123534] sm:text-2xl">{t.mySubjects}</h2>
              <p className="mt-2 text-sm text-slate-500">{t.subjectsDescription}</p>
            </div>
            <Link href="/subjects" className="text-sm font-bold text-[#08736f] hover:underline">
              {t.allSubjects} ←
            </Link>
          </div>

          {subjects.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              {t.noSubjects}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {subjects.map((subject) => (
                <Link key={subject.slug} href={`/subjects/${subject.slug}`}>
                  <div className="h-full rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg sm:p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-2xl">
                      {subject.icon}
                    </div>
                    <h3 className="mt-4 font-extrabold text-[#123534]">
                      {isArabic ? subject.ar : subject.en}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section id="my-courses" className="mt-12">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold text-[#123534] sm:text-2xl">{t.recommendedCourses}</h2>
            <p className="mt-2 text-sm text-slate-500">{t.coursesDescription}</p>
          </div>

          {courses.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm leading-7 text-slate-500">
              {t.noCourses}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {courses.map((course) => (
                <Link key={course.id} href={`/courses/${course.id}`} className="block rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-2xl">
                      {course.subjectIcon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#08736f]">
                        {isArabic ? course.subjectNameAr : course.subjectNameEn}
                      </p>
                      <h3 className="mt-1 font-extrabold leading-6 text-[#123534]">{course.title}</h3>
                    </div>
                  </div>
                  {course.description && (
                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-500">
                      {course.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <span>📚 {course.lessonCount} {t.lessons}</span>
                    <span>{t.teacher}: <strong className="text-[#123534]">{course.teacherName}</strong></span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-5">
            <Link href="/courses" className="inline-flex rounded-xl bg-[#123534] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#253B63]">
              {t.exploreCourses}
            </Link>
          </div>
        </section>

        <section id="teachers" className="mt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#123534] sm:text-2xl">{t.teachersTitle}</h2>
              <p className="mt-2 text-sm text-slate-500">{t.teachersDescription}</p>
            </div>
            <Link href="/teachers" className="text-sm font-bold text-[#08736f] hover:underline">
              {t.browseTeachers} ←
            </Link>
          </div>

          {teachers.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              {t.noTeachers}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {teachers.map((teacher) => (
                <Link key={teacher.id} href="/teachers" aria-label={isArabic ? `عرض المدرسين - ${teacher.name}` : `Browse teachers - ${teacher.name}`} className="block rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200">
                  <div className="flex items-center gap-4">
                    {teacher.avatarUrl ? (
                      <Image
                        src={teacher.avatarUrl}
                        alt={teacher.name}
                        width={56}
                        height={56}
                        unoptimized
                        className="h-14 w-14 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-xl font-extrabold text-[#08736f]">
                        {teacher.name.trim().charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-[#123534]">{teacher.name}</h3>
                      <p className="mt-1 text-xs font-bold text-[#08736f]">
                        {teacher.subjects.length > 0
                          ? teacher.subjects
                              .map((subject) => isArabic ? subject.ar : subject.en)
                              .join(" • ")
                          : t.courses}
                      </p>
                    </div>
                  </div>
                  {teacher.bio && (
                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                      {teacher.bio}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section id="upcoming-sessions" className="mt-12">
          <Link
            href="/live-sessions"
            aria-label={t.viewAllSessions}
            className="group relative block overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123534] via-[#08736f] to-[#176B86] p-6 text-white shadow-[0_18px_55px_rgba(8,115,111,0.18)] outline-none transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_65px_rgba(8,115,111,0.26)] focus-visible:ring-4 focus-visible:ring-teal-300 sm:p-8 lg:p-10"
          >
            <div className="pointer-events-none absolute -end-16 -top-24 h-64 w-64 rounded-full bg-cyan-200/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 start-1/3 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-extrabold text-cyan-100 backdrop-blur">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className={`absolute inline-flex h-full w-full rounded-full ${activeSessions.some((session) => session.isLive) ? "animate-ping bg-red-300 opacity-75" : "bg-cyan-200 opacity-50"}`} />
                    <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${activeSessions.some((session) => session.isLive) ? "bg-red-400" : "bg-cyan-200"}`} />
                  </span>
                  {activeSessions.some((session) => session.isLive) ? t.liveCount : t.upcoming}
                </div>
                <h2 className="text-2xl font-black leading-tight sm:text-3xl">{t.upcoming}</h2>
                <p className="mt-3 max-w-lg text-sm leading-7 text-white/75 sm:text-base">{t.upcomingDescription}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold">
                    {activeSessions.length} {t.sessionsCount}
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#08736f] shadow-lg transition group-hover:bg-cyan-50">
                    {t.openSessions}
                    <span aria-hidden="true">{isArabic ? "←" : "→"}</span>
                  </span>
                </div>
              </div>
              <div className="grid w-full max-w-md gap-3 sm:grid-cols-2 lg:w-[390px] lg:shrink-0">
                {activeSessions.length > 0 ? activeSessions.slice(0, 2).map((session) => (
                  <div key={session.id} className="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-cyan-100">{session.courseTitle}</span>
                      {session.isLive && <span className="shrink-0 rounded-full bg-red-400/20 px-2 py-1 text-xs font-extrabold text-red-100">{t.liveNow}</span>}
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm font-extrabold leading-6 text-white">{session.title}</p>
                    <p className="mt-2 text-xs text-white/65">{new Date(session.startsAt).toLocaleString(isArabic ? "ar-EG" : "en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                )) : (
                  <div className="flex min-h-32 items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-5 text-center text-sm leading-7 text-white/75 backdrop-blur-md sm:col-span-2">
                    {t.noSessionPreview}
                  </div>
                )}
              </div>
            </div>
          </Link>
        </section>
      </Container>

      <footer className="mt-16 border-t border-slate-200 bg-white py-7 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} EduHub
      </footer>
    </main>
  );
}
