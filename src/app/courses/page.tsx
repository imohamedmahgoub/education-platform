"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../language-provider";
import { useTranslations } from "@/i18n";
import { Container } from "@/components/layout/Container";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";

const subjects = [
  { value: "all", ar: "كل المواد", en: "All Subjects" },
  { value: "arabic", ar: "اللغة العربية", en: "Arabic" },
  { value: "english", ar: "اللغة الإنجليزية", en: "English" },
  { value: "math", ar: "الرياضيات", en: "Mathematics" },
  { value: "physics", ar: "الفيزياء", en: "Physics" },
  { value: "chemistry", ar: "الكيمياء", en: "Chemistry" },
  { value: "biology", ar: "الأحياء", en: "Biology" },
];

type Course = {
  id: string;
  title: { ar: string; en: string };
  subject: string;
  subjectName: { ar: string; en: string };
};

const courses: Course[] = [];

export default function CoursesPage() {
  const { language } = useLanguage();
  const t = useTranslations("courses");

  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");

  const isArabic = language === "ar";

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLowerCase();

    return courses.filter((course) => {
      const title = course.title[language].toLowerCase();
      const subject = course.subjectName[language].toLowerCase();

      return (
        (!term || title.includes(term) || subject.includes(term)) &&
        (selectedSubject === "all" || course.subject === selectedSubject)
      );
    });
  }, [language, search, selectedSubject]);

  const hasFilters = search.trim() !== "" || selectedSubject !== "all";

  const resetFilters = () => {
    setSearch("");
    setSelectedSubject("all");
  };

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#14213D]"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 h-[72px] border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <Container className="flex h-full items-center justify-between">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-xl font-black text-[#14213D]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14213D] text-lg text-white">
              E
            </span>
            EduHub
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/"
              className="text-sm font-bold text-slate-600 transition hover:text-[#155EEF]"
            >
              {t.home}
            </Link>

            <LanguageSwitcher variant="outline" />
          </div>
        </Container>
      </header>

      {/* Hero */}
      <section className="relative isolate flex min-h-[330px] items-center overflow-hidden bg-[#14213D] py-14 text-white sm:min-h-[370px] sm:py-16">
        <div className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full bg-[#00A6A6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -start-20 -z-10 h-80 w-80 rounded-full bg-[#155EEF]/20 blur-3xl" />

        <Container>
          <div className="max-w-3xl">
            <nav className="mb-7 flex items-center gap-2 text-sm font-semibold text-slate-300">
              <Link href="/" className="transition hover:text-white">
                {t.home}
              </Link>
              <span className="text-slate-500">/</span>
              <span className="text-[#5EEAD4]">{t.page}</span>
            </nav>

            <p className="mb-4 text-sm font-bold tracking-wide text-[#5EEAD4]">
              {t.eyebrow}
            </p>

            <h1 className="max-w-3xl text-[clamp(2rem,4vw,3.25rem)] font-black leading-[1.35] tracking-tight">
              {t.title}
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
              {t.description}
            </p>
          </div>
        </Container>
      </section>

      {/* Courses Content */}
      <section className="min-h-[460px] py-12 sm:py-14">
        <Container>
          <div className="mb-7 flex min-h-9 items-center justify-between gap-4">
            <h2 className="text-xl font-black text-[#14213D] sm:text-2xl">
              {t.results}
            </h2>
          </div>

          {/* Search and Filter */}
          <div className="mb-10 grid grid-cols-1 items-end gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:gap-6 sm:p-6">
            <div className="flex min-w-0 flex-col gap-2">
              <label
                htmlFor="course-search"
                className="min-h-5 text-sm font-bold text-[#14213D]"
              >
                {t.search}
              </label>

              <input
                id="course-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.placeholder}
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#14213D] outline-none transition placeholder:text-slate-400 focus:border-[#00A6A6] focus:bg-white focus:ring-4 focus:ring-[#00A6A6]/10"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <label
                htmlFor="course-subject"
                className="min-h-5 text-sm font-bold text-[#14213D]"
              >
                {t.subject}
              </label>

              <select
                id="course-subject"
                value={selectedSubject}
                onChange={(event) => setSelectedSubject(event.target.value)}
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#14213D] outline-none transition focus:border-[#00A6A6] focus:bg-white focus:ring-4 focus:ring-[#00A6A6]/10"
              >
                {subjects.map((subject) => (
                  <option key={subject.value} value={subject.value}>
                    {isArabic ? subject.ar : subject.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results */}
          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <article
                  key={course.id}
                  className="flex min-h-[230px] flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="mb-4 inline-flex w-fit rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                    {course.subjectName[language]}
                  </span>

                  <h3 className="text-lg font-black">
                    {course.title[language]}
                  </h3>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                📚
              </span>

              <h3 className="text-xl font-black text-[#14213D]">
                {hasFilters ? t.filteredTitle : t.emptyTitle}
              </h3>

              <p className="mt-3 max-w-lg text-sm leading-7 text-slate-500">
                {hasFilters ? t.filteredDescription : t.emptyDescription}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="interactive-button mt-6 rounded-xl bg-[#14213D] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1E3A5F]"
                >
                  {t.reset}
                </button>
              )}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              href="/"
              className="text-sm font-bold text-[#155EEF] transition hover:text-[#1049C7]"
            >
              {t.back}
            </Link>
          </div>
        </Container>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        <Container>
          © {new Date().getFullYear()} EduHub. {t.footer}
        </Container>
      </footer>
    </main>
  );
}
