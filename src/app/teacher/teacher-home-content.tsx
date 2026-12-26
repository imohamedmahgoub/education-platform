"use client";

import RoleArt from "@/components/shared/RoleArt";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useLanguage } from "@/app/language-provider";
import { logoutAction } from "@/lib/auth/actions";

export default function TeacherHomeContent({ name }: { name: string }) {
  const { language } = useLanguage();
  const ar = language === "ar";

  const content = ar ? {
    space: "مساحة المدرس",
    welcome: "أهلًا بيك في EduHub",
    title: "خلّي خبرتك توصل لطلاب أكتر",
    description: "كل أدواتك التعليمية في مكان واحد. أنشئ كورساتك، نظّم دروسك ومحاضراتك، وتابع طلابك من مساحة عمل واحدة.",
    open: "افتح مساحة العمل",
    explore: "تصفح الكورسات",
    section: "كل أدواتك في مكان واحد",
    subtitle: "اختار القسم اللي عايز تبدأ منه.",
    courses: "إدارة الكورسات",
    coursesDesc: "أنشئ كورساتك، حدّث المحتوى وأضف الدروس والفيديوهات.",
    sessions: "المحاضرات المباشرة",
    sessionsDesc: "راجع مواعيد محاضراتك واستعد للقاء طلابك.",
    students: "متابعة الطلاب",
    studentsDesc: "تابع الطلاب المسجلين في كورساتك وآخر التسجيلات.",
    profile: "الملف الشخصي",
    profileDesc: "راجع بياناتك المهنية ومعلومات حسابك.",
    logout: "تسجيل الخروج",
    footer: "منصة واحدة تساعدك تركز على الأهم: تعليم أفضل.",
  } : {
    space: "Teacher workspace",
    welcome: "Welcome to EduHub",
    title: "Share your expertise with more students",
    description: "Everything you need to teach in one place. Create courses, organize lessons and live sessions, and keep track of your students.",
    open: "Open teacher workspace",
    explore: "Explore courses",
    section: "Everything you need, in one place",
    subtitle: "Choose where you would like to get started.",
    courses: "Manage courses",
    coursesDesc: "Create courses, update content, and add lessons and videos.",
    sessions: "Live sessions",
    sessionsDesc: "Review your upcoming sessions and prepare to meet your students.",
    students: "Your students",
    studentsDesc: "Follow course enrollments and the latest student registrations.",
    profile: "Your profile",
    profileDesc: "Review your professional details and account information.",
    logout: "Log out",
    footer: "One platform to help you focus on what matters: better teaching.",
  };

  const cards = [
    { href: "/teacher#course-management", icon: "▤", title: content.courses, desc: content.coursesDesc, color: "bg-teal-50 text-teal-800" },
    { href: "/teacher#sessions", icon: "◷", title: content.sessions, desc: content.sessionsDesc, color: "bg-violet-50 text-violet-700" },
    { href: "/teacher#students", icon: "♧", title: content.students, desc: content.studentsDesc, color: "bg-teal-50 text-teal-700" },
    { href: "/teacher#profile", icon: "◎", title: content.profile, desc: content.profileDesc, color: "bg-amber-50 text-amber-700" },
  ];

  return (
    <main dir={ar ? "rtl" : "ltr"} className="teacher-home min-h-screen overflow-hidden bg-[#F5F7FB] text-[#123534]">
      <RoleArt role="teacher" />
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="EduHub">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#08736f] text-2xl font-black text-white">E</span>
            <span className="text-2xl font-black">Edu<span className="text-[#08736f]">Hub</span></span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden rounded-full bg-teal-50 px-4 py-2 text-xs font-bold text-teal-800 sm:inline-flex">{content.space}</span>
            <Link href="/messages" className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-bold text-teal-800 transition hover:bg-teal-100">{ar ? "الرسائل" : "Messages"}</Link>
            <LanguageSwitcher variant="ghost" className="rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50" />
            <form action={logoutAction}>
              <button type="submit" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4 sm:text-sm">{content.logout}</button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <section className="relative isolate overflow-hidden rounded-[30px] bg-[#123534] px-6 py-10 text-white shadow-2xl shadow-teal-950/10 sm:px-10 sm:py-14 lg:px-14">
          <div className="absolute -end-20 -top-28 -z-10 h-80 w-80 rounded-full bg-teal-700/30 blur-3xl" />
          <div className="absolute -bottom-36 start-1/3 -z-10 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.35fr_.65fr]">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-teal-200">
                <span className="h-2 w-2 rounded-full bg-teal-300" />{content.welcome}
              </span>
              <h1 className="mt-6 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
                {ar ? <>مرحبًا، <span className="text-teal-300">{name}</span></> : <>Hello, <span className="text-teal-300">{name}</span></>}
                <span className="mt-2 block">{content.title}</span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">{content.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/teacher" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#36D6C2] px-6 py-3 text-sm font-extrabold text-[#10243B] shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-200">
                  {content.open}<span aria-hidden="true">{ar ? "←" : "→"}</span>
                </Link>
                <Link href="/courses" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">{content.explore}</Link>
              </div>
            </div>
            <div className="hidden justify-center lg:flex">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-[38px] border border-white/15 bg-white/[0.06]">
                <div className="absolute inset-5 rounded-[30px] border border-dashed border-teal-300/40" />
                <div className="flex h-32 w-32 items-center justify-center rounded-[30px] bg-gradient-to-br from-teal-400 to-teal-700 text-6xl font-black text-white shadow-xl">E</div>
                <span className="absolute -end-5 top-9 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-teal-800 shadow-xl">✦</span>
                <span className="absolute -start-5 bottom-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-300 text-2xl text-[#123534] shadow-xl">▤</span>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12 sm:mt-16">
          <div className="mb-6">
            <span className="text-xs font-extrabold uppercase tracking-[.18em] text-teal-600">EduHub workspace</span>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{content.section}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500">{content.subtitle}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <Link key={card.href} href={card.href} className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_5px_24px_rgba(20,33,61,0.04)] transition duration-300 hover:-translate-y-1 hover:border-teal-100 hover:shadow-xl">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl font-bold ${card.color}`}>{card.icon}</span>
                <h3 className="mt-5 text-base font-extrabold">{card.title}</h3>
                <p className="mt-2 min-h-[72px] text-sm leading-7 text-slate-500">{card.desc}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-teal-800 transition group-hover:gap-3">{content.open}<span aria-hidden="true">{ar ? "←" : "→"}</span></span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="mt-14 border-t border-slate-200 pt-6 text-center text-xs font-medium text-slate-400">© {new Date().getFullYear()} EduHub. {content.footer}</footer>
      </div>
    </main>
  );
}
