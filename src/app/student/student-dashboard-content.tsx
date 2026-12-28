"use client";

import EmptyState from "@/components/shared/EmptyState";
import Logo from "@/components/shared/Logo";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/app/language-provider";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";
import { isLiveSessionAvailable } from "@/lib/live-sessions";

type Course = {
  id: string;
  title: string;
  enrolledAt: string;
  description: string;
  subjectAr: string;
  subjectEn: string;
  subjectIcon: string;
  teacherName: string;
  price: string;
  lessonCount: number;
  completedLessonCount: number;
  progressPercentage: number;
};

type UpcomingSession = {
  id: string;
  courseId: string;
  title: string;
  courseTitle: string;
  startsAt: string;
  durationMinutes: number;
  isLive: boolean;
  status: "LIVE" | "SCHEDULED" | "ENDED" | "CANCELLED";
};

type Subject = {
  slug: string;
  ar: string;
  en: string;
  icon: string;
};

type Props = {
  resume: { courseId: string; courseTitle: string; lessonTitle: string; progressPercentage: number } | null;
  studentName: string;
  email: string;
  phone: string;
  joinedAt: string;
  totalLessons: number;
  upcomingSessions: UpcomingSession[];
  stage: string;
  grade: number;
  system: string;
  track: string | null;
  courses: Course[];
  subjects: Subject[];
  unreadNotificationsCount: number;
  onLogout: () => Promise<void>;
};

const content = {
  ar: {
    home: "الرئيسية",
    courses: "الكورسات",
    subjects: "المواد الدراسية",
    logout: "تسجيل الخروج",
    greeting: "أهلاً بيك",
    subtitle: "دي مساحتك التعليمية، تابع كورساتك وموادك الدراسية من مكان واحد.",
    overview: "نظرة عامة",
    enrolledCourses: "كورساتي",
    enrolledDescription: "الكورسات المسجل فيها",
    subjectsCount: "المواد المقررة",
    lessonsCount: "إجمالي الدروس المسجلة",
    sessionsCount: "المحاضرات المباشرة القادمة",
    enrolledOn: "تاريخ الاشتراك",
    mainCount: "مواد أساسية",
    passCount: "مواد نجاح ورسوب",
    activityCount: "مواد الأنشطة",
    lessons: "درس مسجل",
    price: "السعر",
    joinedAt: "تاريخ إنشاء الحساب",
    upcomingSessions: "محاضراتك المباشرة القادمة",
    upcomingDescription: "مواعيد الحصص المباشرة في الكورسات المسجل فيها.",
    noUpcomingSessions: "مفيش محاضرات مباشرة قادمة حاليًا.",
    academicInfo: "بياناتك الدراسية",
    stage: "المرحلة الدراسية",
    preparatory: "المرحلة الإعدادية",
    secondary: "المرحلة الثانوية",
    grade: "الصف الدراسي",
    first: "الأول",
    second: "الثاني",
    third: "الثالث",
    system: "نظام الدراسة",
    general: "الثانوية العامة",
    baccalaureate: "البكالوريا المصرية",
    track: "الشعبة / المسار",
    noTrack: "غير محدد",
    myCourses: "الكورسات المسجل فيها",
    myCoursesDescription: "كمل رحلتك التعليمية مع الكورسات اللي اشتركت فيها.",
    continueLearning: "استكمال التعلم",
    courseProgress: "تقدمك في الكورس",
    completedLessons: "محاضرات مكتملة",
    noCoursesTitle: "لسه مفيش كورسات عندك",
    noCoursesDescription: "اكتشف الكورسات المتاحة واختار اللي يناسب صفك واحتياجاتك.",
    exploreCourses: "اكتشف الكورسات",
    mySubjects: "موادك الدراسية",
    mySubjectsDescription: "المواد المقررة حسب بياناتك الدراسية.",
    noSubjects: "مفيش مواد متاحة للبيانات الدراسية دي حاليًا.",
    teacher: "المدرس",
    viewAll: "عرض الكل",
    main: "مادة أساسية",
    pass: "نجاح ورسوب",
    activity: "نشاط",
    account: "حساب الطالب",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    welcomeBack: "نورت EduHub",
    notifications: "الإشعارات",
  },
  en: {
    home: "Home",
    courses: "Courses",
    subjects: "Subjects",
    logout: "Log out",
    greeting: "Welcome",
    subtitle: "Your learning space. Keep your courses and school subjects in one place.",
    overview: "Overview",
    enrolledCourses: "My Courses",
    enrolledDescription: "Courses you are enrolled in",
    subjectsCount: "Curriculum Subjects",
    lessonsCount: "Recorded Lessons",
    sessionsCount: "Upcoming Live Sessions",
    enrolledOn: "Enrolled on",
    mainCount: "Main subjects",
    passCount: "Pass / Fail subjects",
    activityCount: "Activities",
    lessons: "recorded lessons",
    price: "Price",
    joinedAt: "Account Created",
    upcomingSessions: "Your Upcoming Live Sessions",
    upcomingDescription: "Your scheduled live classes in enrolled courses.",
    noUpcomingSessions: "There are no upcoming live sessions.",
    academicInfo: "Academic Information",
    stage: "Educational Stage",
    preparatory: "Preparatory Stage",
    secondary: "Secondary Stage",
    grade: "Grade",
    first: "First",
    second: "Second",
    third: "Third",
    system: "Education System",
    general: "General Secondary",
    baccalaureate: "Egyptian Baccalaureate",
    track: "Track",
    noTrack: "Not specified",
    myCourses: "My Enrolled Courses",
    myCoursesDescription: "Continue learning with the courses you have joined.",
    continueLearning: "Continue Learning",
    courseProgress: "Course progress",
    completedLessons: "lessons completed",
    noCoursesTitle: "No courses yet",
    noCoursesDescription: "Explore available courses and find the ones that match your grade and needs.",
    exploreCourses: "Explore Courses",
    mySubjects: "Your School Subjects",
    mySubjectsDescription: "Subjects based on your academic information.",
    noSubjects: "No subjects are currently available for this academic profile.",
    teacher: "Teacher",
    viewAll: "View all",
    main: "Main subject",
    pass: "Pass / Fail",
    activity: "Activity",
    account: "Student Account",
    email: "Email",
    phone: "Phone",
    welcomeBack: "Welcome to EduHub",
    notifications: "Notifications",
  },
};

export default function StudentDashboardContent({
  studentName,
  resume,
  email,
  phone,
  joinedAt,
  totalLessons,
  upcomingSessions,
  stage,
  grade,
  system,
  track,
  courses,
  subjects,
  unreadNotificationsCount,
  onLogout,
}: Props) {
  const { language } = useLanguage();
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 15_000);
    return () => window.clearInterval(interval);
  }, []);
  const activeSessions = upcomingSessions.filter((session) => isLiveSessionAvailable(session, currentTime));
  const t = content[language];
  const isArabic = language === "ar";

  const gradeLabels = [t.first, t.second, t.third];
  const stageLabel = stage === "preparatory" ? t.preparatory : t.secondary;
  const systemLabel =
    system === "baccalaureate" ? t.baccalaureate : t.general;

  const trackLabels: Record<string, string> = {
    science: isArabic ? (grade === 2 ? "علمي" : "علمي علوم") : "Science",
    math: isArabic ? "علمي رياضة" : "Mathematics",
    literature: isArabic ? "أدبي" : "Literature",
    medicine: isArabic ? "الطب وعلوم الحياة" : "Medicine and Life Sciences",
    engineering: isArabic ? "الهندسة وعلوم الحاسب" : "Engineering and Computer Science",
    business: isArabic ? "الأعمال" : "Business",
    arts: isArabic ? "الآداب والفنون" : "Arts and Humanities",
  };

  return (
    <main data-role-theme="student" dir={isArabic ? "rtl" : "ltr"} className="eduhub-student-v2 min-h-screen bg-background pb-16">
      <header className="student-v2-topbar sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <Container className="student-v2-topbar-inner flex min-h-[76px] items-center justify-between gap-4">
          <Link href="/student" className="text-2xl font-black tracking-tight text-primary">
            <span className="flex items-center gap-2"><Logo className="h-9 w-9" /><span>Edu<span className="text-secondary">Hub</span></span></span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-bold text-slate-500 md:flex">
            <Link href="/teachers" className="hover:text-secondary">{isArabic ? "المدرسين" : "Teachers"}</Link>
            <Link href="/live-sessions" className="hover:text-secondary">{isArabic ? "المباشر" : "Live"}</Link>
            <Link href="/account" className="hover:text-secondary">{isArabic ? "حسابي" : "Account"}</Link>
            <Link href="/subjects" className="hover:text-secondary">{t.subjects}</Link>
            <Link href="/courses" className="hover:text-secondary">{t.courses}</Link>
            <Link href="/messages" className="hover:text-secondary">{isArabic ? "الرسائل" : "Messages"}</Link>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <Link href="/notifications" aria-label={t.notifications} className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-[#123534] shadow-sm transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
              <span aria-hidden="true">🔔</span>
              {unreadNotificationsCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-xs font-black leading-none text-white ring-2 ring-white">{unreadNotificationsCount > 99 ? "99+" : unreadNotificationsCount}</span>}
            </Link>
            <form action={onLogout} className="hidden md:block">
              <button type="submit" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4">
                {t.logout}
              </button>
            </form>
          </div>
        </Container>
      </header>

      <Container className="pt-6 sm:pt-9">
        {resume && (
          <Link href={`/learn/${resume.courseId}`} className="resume-card">
            <span className="resume-play" aria-hidden="true">▶</span>
            <span className="min-w-0 flex-1">
              <small>{isArabic ? "كمّل من مكان ما وقفت" : "Pick up where you left off"}</small>
              <strong>{resume.lessonTitle}</strong>
              <span>{resume.courseTitle}</span>
              <progress max={100} value={resume.progressPercentage} aria-label={t.courseProgress} />
            </span>
            <span className="resume-action">{t.continueLearning}</span>
          </Link>
        )}
        <section className="student-v2-hero dashboard-enter relative overflow-hidden rounded-[2rem] bg-[#123534] px-6 py-8 text-white shadow-[0_22px_55px_rgba(20,33,61,0.16)] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[42px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-36 left-[38%] h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-cyan-100">
                <span className="h-2 w-2 rounded-full bg-[#00D1B2]" />
                {t.welcomeBack}
              </span>
              <h1 className="mt-5 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
                {t.greeting}، {studentName}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">{t.subtitle}</p>
              <Link href="/courses" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-secondary px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#0D9488]">
                {t.exploreCourses} <span aria-hidden="true">{isArabic ? "←" : "→"}</span>
              </Link>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.08] p-5 backdrop-blur-sm md:min-w-[230px] md:flex-col md:items-start">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-primary">🎓</div>
              <div>
                <p className="text-xs font-semibold text-slate-300">{t.academicInfo}</p>
                <p className="mt-1 font-extrabold">{stageLabel}</p>
                <p className="mt-1 text-sm text-cyan-100">{t.grade}: {gradeLabels[grade - 1] ?? grade}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="student-v2-stats dashboard-enter dashboard-delay-1 mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {[
            { label: t.enrolledCourses, value: courses.length, detail: t.enrolledDescription, icon: "📚", tone: "bg-cyan-50 text-cyan-700" },
            { label: t.lessonsCount, value: totalLessons, detail: t.lessons, icon: "▶️", tone: "bg-violet-50 text-violet-700" },
            { label: t.subjectsCount, value: subjects.length, detail: t.mySubjects, icon: "📖", tone: "bg-emerald-50 text-emerald-700" },
            { label: t.sessionsCount, value: activeSessions.length, detail: t.upcomingSessions, icon: "🗓️", tone: "bg-orange-50 text-orange-700" },
          ].map((stat) => (
            <Link key={stat.label} href={stat.label === t.enrolledCourses || stat.label === t.lessonsCount ? "#my-courses" : stat.label === t.subjectsCount ? "#my-subjects" : "#upcoming-sessions"} className="block rounded-2xl outline-none transition hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"><Card padding="sm" className="flex min-h-[126px] h-full items-center gap-3 rounded-2xl border-slate-100 shadow-[0_5px_22px_rgba(20,33,61,0.045)] transition-shadow hover:shadow-[0_12px_28px_rgba(20,33,61,0.09)] sm:gap-4 sm:p-5">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${stat.tone}`}>{stat.icon}</div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-500 sm:text-sm">{stat.label}</p>
                <p className="mt-1 text-2xl font-black leading-none text-primary sm:text-3xl">{stat.value}</p>
                <p className="mt-1.5 line-clamp-1 text-xs text-slate-400 sm:text-xs">{stat.detail}</p>
              </div>
            </Card></Link>
          ))}
        </section>

        <div className="student-v2-content-grid mt-10 grid items-start gap-8 lg:grid-cols-12">
          <section id="my-courses" className="student-v2-section dashboard-enter dashboard-delay-2 min-w-0 scroll-mt-24 lg:col-span-7">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black text-primary">{t.myCourses}</h2>
                <p className="mt-1 text-sm text-slate-500">{t.myCoursesDescription}</p>
              </div>
              <Link href="/courses" className="shrink-0 text-sm font-extrabold text-secondary hover:underline">{t.viewAll}</Link>
            </div>

            {courses.length === 0 ? (
              <EmptyState art="courses" title={t.noCoursesTitle} href="/courses" action={t.exploreCourses}>{t.noCoursesDescription}</EmptyState>
            ) : (
              <div className="space-y-4">
                {courses.map((course) => (
                  <Link key={course.id} href={`/learn/${course.id}`} className="block rounded-2xl outline-none transition hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"><Card padding="none" className="overflow-hidden rounded-2xl border-slate-100 shadow-[0_6px_24px_rgba(20,33,61,0.045)] transition hover:shadow-[0_14px_34px_rgba(20,33,61,0.09)]">
                    <div className="flex gap-4 p-4 sm:p-5">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F0F5FA] text-3xl sm:h-16 sm:w-16">{course.subjectIcon}</div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-extrabold text-secondary">{isArabic ? course.subjectAr : course.subjectEn}</p>
                        <h3 className="mt-1 text-base font-black leading-6 text-primary sm:text-lg">{course.title}</h3>
                        {course.description && <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-slate-500">{course.description}</p>}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5">
                      <div className="flex flex-wrap gap-2 text-xs font-bold text-slate-500">
                        <span className="rounded-lg bg-white px-3 py-2">📚 {course.lessonCount} {t.lessons}</span>
                        <span className="rounded-lg bg-white px-3 py-2">{t.price}: {course.price}</span>
                      </div>
                      <p className="text-xs text-slate-500">{t.teacher}: <span className="font-extrabold text-primary">{course.teacherName}</span></p>
                    </div>
                    <p className="px-4 pb-4 text-xs text-slate-400 sm:px-5">
                      {t.enrolledOn}: {new Date(course.enrolledAt).toLocaleDateString(isArabic ? "ar-EG-u-nu-latn" : "en-US", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                    <div className="px-4 pb-4 sm:px-5">
                      <div className="mb-3">
                        <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                          <span className="font-bold text-slate-500">{t.courseProgress}</span>
                          <span className="font-extrabold text-secondary">{course.progressPercentage}%</span>
                        </div>
                        <div
                          className="h-2 overflow-hidden rounded-full bg-slate-100"
                          role="progressbar"
                          aria-label={t.courseProgress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={course.progressPercentage}
                        >
                          <div className="h-full rounded-full bg-secondary transition-all" style={{ width: `${course.progressPercentage}%` }} />
                        </div>
                        <p className="mt-1.5 text-xs text-slate-400">{course.completedLessonCount} {t.completedLessons} / {course.lessonCount}</p>
                      </div>
                      <span className="inline-flex min-h-10 items-center justify-center rounded-xl bg-secondary px-5 py-2.5 text-sm font-extrabold text-white">
                        {t.continueLearning}
                      </span>
                    </div>
                  </Card></Link>
                ))}
              </div>
            )}
          </section>

          <aside className="student-v2-aside dashboard-enter dashboard-delay-3 space-y-8 lg:col-span-5">
            <section id="upcoming-sessions" className="scroll-mt-24">
              <div className="mb-5">
                <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-secondary">{t.overview}</p>
                <h2 className="text-2xl font-black text-primary">{t.upcomingSessions}</h2>
                <p className="mt-1 text-sm text-slate-500">{t.upcomingDescription}</p>
              </div>
              <Link href="/live-sessions" aria-label={isArabic ? "عرض كل المحاضرات المباشرة" : "View all live classes"} className="group relative block overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123534] via-[#08736f] to-[#176B86] p-5 text-white shadow-[0_18px_55px_rgba(8,115,111,0.16)] outline-none transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_65px_rgba(8,115,111,0.24)] focus-visible:ring-4 focus-visible:ring-teal-300 sm:p-7">
                <div className="pointer-events-none absolute -end-16 -top-24 h-56 w-56 rounded-full bg-cyan-200/15 blur-3xl" />
                <div className="relative flex flex-col gap-6">
                  <div className="max-w-xl">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-extrabold text-cyan-100 backdrop-blur">
                      <span className={`h-2.5 w-2.5 rounded-full ${activeSessions.some((session) => session.isLive) ? "animate-pulse bg-red-400" : "bg-cyan-200"}`} />
                      {activeSessions.some((session) => session.isLive) ? (isArabic ? "في محاضرة شغالة دلوقتي" : "A class is live now") : (isArabic ? "جدول محاضراتك" : "Your live class schedule")}
                    </div>
                    <h3 className="text-2xl font-black leading-tight sm:text-3xl">{t.upcomingSessions}</h3>
                    <p className="mt-3 max-w-lg text-sm leading-7 text-white/75">{t.upcomingDescription}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold">{activeSessions.length} {isArabic ? "محاضرة متاحة" : "available classes"}</span>
                      <span className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#08736f] shadow-lg transition group-hover:bg-cyan-50">{isArabic ? "استكشف المحاضرات" : "Explore live classes"} <span aria-hidden="true">{isArabic ? "←" : "→"}</span></span>
                    </div>
                  </div>
                  <div className="grid w-full gap-3 sm:grid-cols-2">
                    {activeSessions.length > 0 ? activeSessions.slice(0, 2).map((session) => (
                      <div key={session.id} className="min-w-0 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                        <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-cyan-100">{session.courseTitle}</span>{session.isLive && <span className="shrink-0 rounded-full bg-red-400/20 px-2 py-1 text-xs font-extrabold text-red-100">{isArabic ? "مباشرة الآن" : "Live now"}</span>}</div>
                        <p className="mt-3 line-clamp-2 text-sm font-extrabold leading-6 text-white">{session.title}</p>
                        <p className="mt-2 text-xs text-white/65">{new Date(session.startsAt).toLocaleString(isArabic ? "ar-EG-u-nu-latn" : "en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
                      </div>
                    )) : <div className="flex min-h-32 items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-5 text-center text-sm leading-7 text-white/75 backdrop-blur-md sm:col-span-2">{t.noUpcomingSessions}</div>}
                  </div>
                </div>
              </Link>
            </section>

            <section>
              <div className="mb-4">
                <h2 id="account" className="scroll-mt-24 text-xl font-black text-primary">{t.academicInfo}</h2>
                <p className="mt-1 text-sm text-slate-500">{t.account}</p>
                <Link href="/account" className="text-sm font-bold text-secondary hover:underline">{isArabic ? "تعديل بياناتي" : "Edit my details"}</Link>
              </div>
              <Card className="rounded-2xl border-slate-100 shadow-[0_6px_24px_rgba(20,33,61,0.045)]">
                <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF3F9] text-2xl">🎓</div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-primary">{studentName}</p>
                    <p className="mt-1 text-xs text-slate-500">{stageLabel} · {t.grade}: {gradeLabels[grade - 1] ?? grade}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                  <InfoItem label={t.stage} value={stageLabel} />
                  <InfoItem label={t.grade} value={`${gradeLabels[grade - 1] ?? grade}`} />
                  {stage === "secondary" && <InfoItem label={t.system} value={systemLabel} />}
                  {stage === "secondary" && <InfoItem label={t.track} value={track ? trackLabels[track] ?? track : t.noTrack} />}
                  <InfoItem label={t.joinedAt} value={new Date(joinedAt).toLocaleDateString(isArabic ? "ar-EG-u-nu-latn" : "en-US", { year: "numeric", month: "short", day: "numeric" })} />
                  {email && <InfoItem label={t.email} value={email} />}
                  {phone && <InfoItem label={t.phone} value={phone} />}
                </div>
              </Card>
            </section>
          </aside>
        </div>

        <section id="my-subjects" className="student-v2-subjects dashboard-enter dashboard-delay-4 mt-12 scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black text-primary">{t.mySubjects}</h2>
              <p className="mt-1 text-sm text-slate-500">{t.mySubjectsDescription}</p>
            </div>
            <Link href="/subjects" className="text-sm font-extrabold text-secondary hover:underline">{t.viewAll}</Link>
          </div>

          {subjects.length === 0 ? (
            <EmptyState art="search" title={t.noSubjects} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {subjects.map((subject) => (
                <Link key={subject.slug} href={`/subjects/${subject.slug}`}>
                  <Card hover className="flex h-full items-center gap-3 rounded-2xl border-slate-100 shadow-[0_5px_20px_rgba(20,33,61,0.04)] hover:shadow-[0_12px_28px_rgba(20,33,61,0.08)]">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F0F5FA] text-2xl">{subject.icon}</span>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-primary">{isArabic ? subject.ar : subject.en}</h3>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </Container>
    </main>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold text-text-secondary">{label}</p>
      <p className="mt-2 break-words text-sm font-bold text-primary">{value}</p>
    </div>
  );
}
