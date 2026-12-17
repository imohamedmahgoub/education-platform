
"use client";

import { useTranslations } from "@/i18n";
import { Container } from "@/components/layout/Container";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";

import { useEffect, useState } from "react";
import { useLanguage } from "./language-provider";
import Link from "next/link";
import { logoutAction } from "@/lib/auth/actions";

const subjectIcons = ["📐", "⚛️", "🧪", "🧬", "📖"];

export default function Home({
  isAuthenticated,
  accountRole,
  teacherApplicationStatus,
}: {
  isAuthenticated: boolean;
  accountRole?: string | null;
  teacherApplicationStatus?: string | null;
}) {
  const { language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [courseSearch, setCourseSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const isArabic = language === "ar";
  const t = useTranslations("home");
  const isTeacher = accountRole === "TEACHER";
  const dashboardHref = isTeacher
    ? teacherApplicationStatus === "APPROVED" ? "/teacher" : "/teacher/pending"
    : "/student";
  const dashboardLabel = isTeacher
    ? (isArabic ? "لوحة المدرس" : "Teacher workspace")
    : t.studentDashboard;

  // Scroll reveal animation
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            entry.target.classList.remove("reveal-pending");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    elements.forEach((element) => {
      element.classList.add("reveal-pending");
      observer.observe(element);
    });

    // Safety fallback: never leave content hidden
    const fallback = window.setTimeout(() => {
      elements.forEach((element) => {
        element.classList.add("is-visible");
        element.classList.remove("reveal-pending");
      });

      observer.disconnect();
    }, 2500);

    return () => {
      window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  // Header scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menu when switching to desktop width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const toggleMenu = () => {
    setMenuOpen((current) => !current);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

const liveHref = "#live";
const startHref = isAuthenticated ? "/courses" : "/register";

const navLinks = [
  { label: t.nav[0], href: "/" },
  { label: t.nav[1], href: "/subjects" },
  { label: t.nav[2], href: "/teachers" },
  { label: t.nav[3], href: "/courses" },
  { label: t.nav[4], href: liveHref },
];

  return (
    <main
  dir={isArabic ? "rtl" : "ltr"}
  className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#14213D]"
>
      {/* Header */}
      <header
        className={`site-header sticky top-0 z-[9999] border-b border-slate-100 bg-white/95 backdrop-blur-md ${
          scrolled ? "site-header-scrolled" : ""
        }`}
      >
        <div className="mx-auto flex min-h-[68px] w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

          {/* Logo */}
          <Link href="/" onClick={closeMenu} className="flex shrink-0 items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#155EEF] text-xl font-black text-white sm:h-10 sm:w-10">
              E
            </span>

            <span className="text-xl font-extrabold tracking-tight text-[#14213D] sm:text-2xl">
              Edu<span className="text-[#155EEF]">Hub</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-4 text-sm font-semibold text-slate-600 lg:flex xl:gap-7">
            {navLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap transition-colors hover:text-[#155EEF] ${
                  index === 0 ? "text-[#155EEF]" : ""
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <LanguageSwitcher
              variant="ghost"
              className="rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
            />

            {isAuthenticated ? (
              <>
                <Link
                  href={dashboardHref}
                  className="whitespace-nowrap rounded-xl border border-[#155EEF] px-4 py-3 text-sm font-bold text-[#155EEF] transition hover:bg-blue-50"
                >
                  {dashboardLabel}
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="whitespace-nowrap rounded-xl bg-[#155EEF] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-[#1049C7]"
                  >
                    {t.logout}
                  </button>
                </form>
              </>
            ) : (
              <>
                <a
                  href="/login"
                  className="whitespace-nowrap rounded-xl px-3 py-2 text-sm font-bold text-[#155EEF]"
                >
                  {t.login}
                </a>

                <a
                  href="/register"
                  className="whitespace-nowrap rounded-xl bg-[#155EEF] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-[#1049C7]"
                >
                  {t.register}
                </a>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <LanguageSwitcher
              variant="outline"
              compact
              onSwitch={closeMenu}
              className="min-h-10 min-w-12 rounded-xl border-slate-200 px-3 py-2 text-xs font-extrabold text-[#155EEF] active:bg-blue-50 sm:text-sm"
            />

            <button
              type="button"
              onClick={toggleMenu}
              aria-label={menuOpen ? t.closeMenu : t.menu}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="interactive-button flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-xl text-[#14213D] transition hover:bg-slate-50 active:bg-blue-50"
            >
              <span className="menu-icon" key={menuOpen ? "close" : "open"}>
                {menuOpen ? "✕" : "☰"}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          id="mobile-navigation"
          aria-hidden={!menuOpen}
          className={`mobile-menu lg:hidden ${menuOpen ? "mobile-menu-open" : ""}`}
        >
          <nav className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5">
            {navLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
                className={`mobile-nav-link font-semibold transition-colors hover:text-[#155EEF] ${
                  index === 0 ? "text-[#155EEF]" : "text-slate-600"
                }`}
              >
                {link.label}
              </a>
            ))}

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              {isAuthenticated ? (
                <>
                  <Link
                    href={dashboardHref}
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={closeMenu}
                    className="rounded-xl border border-[#155EEF] px-4 py-2 text-sm font-bold text-[#155EEF]"
                  >
                    {dashboardLabel}
                  </Link>
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      tabIndex={menuOpen ? 0 : -1}
                      className="rounded-xl bg-[#155EEF] px-4 py-2 text-sm font-bold text-white"
                    >
                      {t.logout}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <a
                    href="/login"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={closeMenu}
                    className="font-bold text-[#155EEF]"
                  >
                    {t.login}
                  </a>

                  <a
                    href="/register"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={closeMenu}
                    className="rounded-xl bg-[#155EEF] px-4 py-2 text-sm font-bold text-white"
                  >
                    {t.register}
                  </a>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Hero */}
{/* Hero */}
<section className="relative">
  <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:gap-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-20">

    {/* Hero Text */}
    <div className="relative z-10 min-w-0 w-full">
            <div className="reveal mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-[#155EEF] sm:mb-6 sm:px-4 sm:text-sm">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#155EEF]" />
              {t.badge}
            </div>

            <h1 className="reveal reveal-delay-1 max-w-2xl text-[clamp(2rem,6vw,3.75rem)] font-black leading-[1.35] tracking-tight text-[#14213D]">
              {t.heroTitle}
              <br />
              <span className="text-[#155EEF]">{t.heroHighlight}</span>
            </h1>

            <p className="reveal reveal-delay-2 mt-5 max-w-xl text-base leading-8 text-slate-500 sm:mt-6 sm:text-lg sm:leading-9">
              {t.heroDescription}
            </p>

            <div className="reveal reveal-delay-3 mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
              <Link
                href="/courses"
                className="rounded-2xl bg-[#155EEF] px-6 py-4 text-center text-sm font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-[#1049C7] sm:px-7 sm:text-base"
              >
                {t.exploreCourses} {isArabic ? "←" : "→"}
              </Link>

              <a
                href="/teachers"
                className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-center text-sm font-bold text-[#14213D] transition hover:border-blue-200 hover:bg-blue-50 sm:px-7 sm:text-base"
              >
                {t.browseTeachers}
              </a>
            </div>

            {/* Search */}
            <form action="/courses" method="get" className="reveal reveal-delay-3 mt-8 flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl shadow-slate-200/60 sm:mt-10 sm:flex-row sm:gap-3 sm:p-3">
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <span className="text-xl text-slate-400">⌕</span>

                <input
                  type="search"
                  name="search"
                  dir="auto"
                  value={courseSearch}
                  onChange={(event) => setCourseSearch(event.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                className="interactive-button rounded-xl bg-[#14213D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#253B63] sm:px-7"
              >
                {t.search}
              </button>
            </form>

            {/* Benefits */}
            <div className="reveal mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-slate-500 sm:mt-8 sm:gap-x-7 sm:text-sm">
              {t.benefits.map((benefit) => (
                <span key={benefit}>✓ {benefit}</span>
              ))}
            </div>
          </div>

          {/* Hero Visual */}
          <div className="reveal reveal-delay-2 relative mx-auto w-full min-w-0 max-w-[560px] lg:w-full">
            <div className="absolute -right-5 top-5 h-32 w-32 rounded-full bg-cyan-200/60 blur-3xl sm:h-48 sm:w-48" />
            <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-full bg-orange-200/60 blur-3xl sm:h-48 sm:w-48" />

            <div className="hero-visual relative w-full min-w-0 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#123FAD] via-[#155EEF] to-[#53B9DE] p-4 shadow-2xl shadow-blue-200/70 sm:rounded-[2.5rem] sm:p-7 lg:p-8">
              <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full border-[30px] border-white/10 sm:h-64 sm:w-64" />
              <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[30px] border-white/10" />

              {/* Visual Header */}
              <div className="relative flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-blue-100 sm:text-sm">
                    EduHub
                  </p>

                  <h3 className="mt-1 text-lg font-black text-white sm:text-2xl">
                    {t.dashboardTitle}
                  </h3>

                  <p className="mt-1 text-[11px] text-blue-100 sm:text-sm">
                    {t.dashboardSubtitle}
                  </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-xl text-white backdrop-blur sm:h-12 sm:w-12">
                  ✦
                </div>
              </div>

              {/* Dashboard Card */}
              <div className="relative mt-6 rounded-2xl bg-white p-4 shadow-xl sm:mt-8 sm:rounded-3xl sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-500 sm:text-sm">
                      {t.achievement}
                    </p>

                    <p className="mt-2 text-3xl font-black text-[#155EEF] sm:text-4xl">
                      85%
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl sm:h-16 sm:w-16 sm:text-3xl">
                    🎯
                  </div>
                </div>

                <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-blue-50">
                  <div className="progress-fill h-full w-[85%] rounded-full bg-gradient-to-r from-[#155EEF] to-[#53B9DE]" />
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 sm:text-xs">
                  <span>{t.completed}</span>
                  <span>85 / 100</span>
                </div>

                {/* Weekly Goal */}
                <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-[#F4F7FF] p-3 sm:p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-xl">
                      📚
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#14213D] sm:text-sm">
                        {t.weeklyGoal}
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400 sm:text-xs">
                        {t.ready}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#155EEF] shadow-sm">
                    4 / 5
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-[#14213D] sm:text-sm">
                    {t.learning}
                  </span>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#155EEF] text-white">
                    {isArabic ? "←" : "→"}
                  </span>
                </div>
              </div>

              <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-white/20 pt-4 text-xs font-semibold text-white sm:mt-6 sm:pt-5 sm:text-sm">
                <span>EduHub</span>

                <span>
                  {isArabic ? "تعلم • تطور • تفوق" : "Learn • Grow • Succeed"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects */}
      <section id="subjects" className="py-12 sm:py-16">
        <Container>
          <div className="reveal mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <div className="min-w-0">
              <SectionHeader
                eyebrow={t.subjectsEyebrow}
                title={t.subjectsTitle}
                description={t.subjectsDescription}
                className="space-y-0"
                eyebrowClassName="mb-2 text-sm font-bold text-[#155EEF]"
                titleClassName="text-[clamp(1.5rem,4vw,2rem)]"
                descriptionClassName="mt-3 text-sm leading-7 text-slate-500 sm:text-base"
              />
            </div>

            <Link
              href="/subjects"
              className="shrink-0 text-sm font-bold text-[#155EEF] transition hover:text-[#1049C7] sm:text-base"
            >
              {t.allSubjects} {isArabic ? "←" : "→"}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {t.subjects.map((subject, index) => (
              <Link
                href="/subjects"
                key={subject}
                className={`reveal reveal-delay-${(index % 3) + 1} subject-card group flex min-w-0 flex-col items-center rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-sm transition sm:p-5`}
              >
                <span
                  className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-xl sm:mb-4 sm:h-14 sm:w-14 sm:text-2xl ${
                    index % 2 === 0 ? "bg-blue-50" : "bg-orange-50"
                  }`}
                >
                  {subjectIcons[index]}
                </span>

                <span className="text-sm font-extrabold text-[#14213D] transition group-hover:text-[#155EEF] sm:text-base">
                  {subject}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Teachers */}
      <section id="teachers" className="bg-white py-14 text-center sm:py-16">
        <Container>
          <div className="reveal">
            <SectionHeader
              title={t.teachersTitle}
              description={t.teachersDescription}
              className="items-center"
              titleClassName="text-[clamp(1.5rem,4vw,2rem)]"
              descriptionClassName="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base"
            />

            <a
              href="/teachers"
              className="interactive-button mt-6 inline-flex rounded-xl bg-[#14213D] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#1E3A5F]"
            >
              {t.browseTeachers}
            </a>
          </div>
        </Container>
      </section>

      {/* Courses */}
      <section id="courses" className="py-14 text-center sm:py-16">
        <Container>
          <div className="reveal">
            <SectionHeader
              title={t.coursesTitle}
              description={t.coursesDescription}
              className="items-center"
              titleClassName="text-[clamp(1.5rem,4vw,2rem)]"
              descriptionClassName="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base"
            />
            <Link
              href="/courses"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#155EEF] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#1049C7]"
            >
              {t.exploreCourses} {isArabic ? "←" : "→"}
            </Link>
          </div>
        </Container>
      </section>

      {/* Final CTA */}
      <section
        id="live"
        className="bg-[#14213D] px-4 py-12 text-center text-white sm:px-6 sm:py-16"
      >
        <div className="reveal">
          <h2 className="text-[clamp(1.5rem,4vw,2rem)] font-black">
            {t.finalTitle}
          </h2>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">
            {t.finalDescription}
          </p>

          <a
            href={startHref}
            className="mt-7 inline-flex rounded-xl bg-white px-7 py-3 font-bold text-[#155EEF] transition hover:-translate-y-1"
          >
            {t.start}
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0D172B] px-4 py-7 text-center text-xs text-slate-400 sm:px-6 sm:text-sm">
        © 2026 EduHub. {t.copyright}
      </footer>
    </main>
  );
}
