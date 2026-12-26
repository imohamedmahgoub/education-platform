"use client";

import { useTranslations } from "@/i18n";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../language-provider";

type SubjectOption = {
  value: string;
  ar: string;
  en: string;
};

type Teacher = {
  id: string;
  name: string;
  bio: string;
  avatarUrl: string | null;
  qualification: string;
  experienceYears: number | null;
  courseCount: number;
  subjects: { slug: string; ar: string; en: string }[];
};

type TeachersPageProps = {
  teachers: Teacher[];
  subjects: SubjectOption[];
  isStudent: boolean;
};

export default function TeachersPage({
  teachers,
  subjects,
  isStudent,
}: TeachersPageProps) {
  const subjectOptions = [
    { value: "all", ar: "كل المواد", en: "All Subjects" },
    ...subjects,
  ];
  const { language, setLanguage } = useLanguage();
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");

  const isArabic = language === "ar";
  const t = useTranslations("teachers");
  const homeHref = isStudent ? "/student" : "/";
  const homeLabel = isStudent ? (isArabic ? "لوحة الطالب" : "Student Dashboard") : t.home;

  const filteredTeachers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return teachers.filter((teacher) => {
      const name = teacher.name.toLowerCase();
      const teacherSubjects = teacher.subjects.map((subject) =>
        `${subject.ar} ${subject.en}`.toLowerCase(),
      );

      return (
        (!term ||
          name.includes(term) ||
          teacherSubjects.some((subject) => subject.includes(term))) &&
        (selectedSubject === "all" ||
          teacher.subjects.some((subject) => subject.slug === selectedSubject))
      );
    });
  }, [search, selectedSubject, teachers]);

  const hasFilters =
    search.trim() !== "" || selectedSubject !== "all";

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#123534]"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 h-[72px] border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-xl font-black text-[#123534]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#123534] text-lg text-white">
              E
            </span>
            EduHub
          </Link>

          <div className="flex h-full items-center gap-4 sm:gap-6">
            <Link
              href={homeHref}
              className="text-sm font-bold text-slate-600 transition hover:text-[#08736f]"
            >
              {homeLabel}
            </Link>

            <button
              type="button"
              onClick={() => setLanguage(isArabic ? "en" : "ar")}
              className="interactive-button inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-bold text-[#123534] transition hover:border-[#00A6A6] hover:text-[#008F8F]"
            >
              {isArabic ? "English" : "العربية"}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate flex min-h-[330px] items-center overflow-hidden bg-[#123534] px-4 py-14 text-white sm:min-h-[370px] sm:px-6 sm:py-16">
        <div className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full bg-[#00A6A6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -start-20 -z-10 h-80 w-80 rounded-full bg-[#08736f]/20 blur-3xl" />

        <div className="mx-auto w-full max-w-7xl">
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
        </div>
      </section>

      {/* Teachers Content */}
      <section className="mx-auto min-h-[460px] w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-7 flex min-h-9 items-center justify-between gap-4">
          <h2 className="text-xl font-black text-[#123534] sm:text-2xl">
            {t.results}
          </h2>
        </div>

        {/* Search and Filter */}
        <div className="mb-10 grid grid-cols-1 items-end gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:gap-6 sm:p-6">
          <div className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor="teacher-search"
              className="min-h-5 text-sm font-bold text-[#123534]"
            >
              {t.search}
            </label>

            <input
              id="teacher-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.placeholder}
              className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#123534] outline-none transition placeholder:text-slate-400 focus:border-[#00A6A6] focus:bg-white focus:ring-4 focus:ring-[#00A6A6]/10"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label
              htmlFor="teacher-subject"
              className="min-h-5 text-sm font-bold text-[#123534]"
            >
              {t.subject}
            </label>

            <select
              id="teacher-subject"
              value={selectedSubject}
              onChange={(event) =>
                setSelectedSubject(event.target.value)
              }
              className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#123534] outline-none transition focus:border-[#00A6A6] focus:bg-white focus:ring-4 focus:ring-[#00A6A6]/10"
            >
              {subjectOptions.map((subject) => (
                <option key={subject.value} value={subject.value}>
                  {isArabic ? subject.ar : subject.en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results */}
        {filteredTeachers.length > 0 ? (
          <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTeachers.map((teacher) => (
              <article
                key={teacher.id}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center gap-4">
                  {teacher.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={teacher.avatarUrl}
                      alt={teacher.name}
                      className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-2xl font-black text-teal-700">
                      {teacher.name.trim().charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="break-words text-lg font-black">{teacher.name}</h3>
                    {teacher.experienceYears !== null && (
                      <p className="mt-1 text-xs font-semibold text-slate-500">
                        {isArabic
                          ? `سنوات الخبرة: ${teacher.experienceYears}`
                          : `Years of experience: ${teacher.experienceYears}`}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {teacher.subjects.map((subject) => (
                    <span key={subject.slug} className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                      {subject[language]}
                    </span>
                  ))}
                </div>

                {teacher.qualification && (
                  <p className="mt-3 text-sm font-bold text-slate-600">🎓 {teacher.qualification}</p>
                )}
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-slate-500">
                  {teacher.bio || (isArabic ? "مدرس معتمد على EduHub" : "Approved EduHub teacher")}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {teacher.courseCount > 0 ? (
                    <Link
                      href={`/courses?search=${encodeURIComponent(teacher.name)}`}
                      className="flex min-h-12 items-center justify-center rounded-xl bg-[#08736f] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-teal-800"
                    >
                      {isArabic ? `عرض الكورسات (${teacher.courseCount})` : `View courses (${teacher.courseCount})`}
                    </Link>
                  ) : (
                    <p className="flex min-h-12 items-center justify-center text-center text-sm font-bold text-slate-400">
                      {isArabic ? "لسه مفيش كورسات منشورة" : "No published courses yet"}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:min-h-[340px] sm:px-10">
            <div className="mb-6 flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-[#E6F7F7] text-3xl text-[#008F8F]">
              ✦
            </div>

            <h3 className="text-xl font-black leading-relaxed text-[#123534] sm:text-2xl">
              {hasFilters ? t.filteredTitle : t.emptyTitle}
            </h3>

            <p className="mt-3 max-w-xl text-sm leading-8 text-slate-500">
              {hasFilters
                ? t.filteredDescription
                : t.emptyDescription}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedSubject("all");
                }}
                className="interactive-button mt-7 inline-flex h-12 items-center justify-center rounded-xl bg-[#123534] px-7 text-sm font-bold text-white transition hover:bg-[#1E3A5F]"
              >
                {t.reset}
              </button>
            )}
          </div>
        )}

        {/* Back */}
        <div className="mt-10 flex justify-center">
          <Link
            href={homeHref}
            className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-7 text-sm font-bold text-[#123534] transition hover:border-[#00A6A6] hover:text-[#008F8F]"
          >
            {isStudent ? (isArabic ? "العودة إلى لوحة الطالب" : "Back to Student Dashboard") : t.back}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="flex min-h-[68px] items-center justify-center border-t border-slate-200 bg-white px-4 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} EduHub. {t.footer}
      </footer>
    </main>
  );
}
