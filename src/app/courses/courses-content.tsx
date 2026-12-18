"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../language-provider";
import { useTranslations } from "@/i18n";
import { Container } from "@/components/layout/Container";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import type { CourseEnrollmentMode } from "@/lib/courses/config";
import { SavedCourseButton } from "./saved-course-button";

type SubjectOption = {
  value: string;
  ar: string;
  en: string;
};

type Course = {
  id: string;
  title: { ar: string; en: string };
  description: string;
  price: string;
  stage: string;
  grade: string;
  subject: string;
  subjectName: { ar: string; en: string };
  subjectIcon: string;
  teacherName: string;
  lessonCount: number;
  isEnrolled: boolean;
  isSaved: boolean;
};

type CoursesPageProps = {
  courses: Course[];
  subjects: SubjectOption[];
  viewerRole: "STUDENT" | "TEACHER" | "ADMIN";
  enrollmentMode: CourseEnrollmentMode;
  studentStage: string | null;
  studentGrade: string | null;
  initialSearch: string;
  savedCourseIds: string[];
};

export default function CoursesPage({
  courses,
  subjects,
  viewerRole,
  enrollmentMode,
  studentStage,
  studentGrade,
  initialSearch,
  savedCourseIds,
}: CoursesPageProps) {
  const { language } = useLanguage();
  const t = useTranslations("courses");
  const isArabic = language === "ar";
  const isStudent = viewerRole === "STUDENT";

  const [search, setSearch] = useState(initialSearch);
  const [selectedSubject, setSelectedSubject] = useState("all");

  const subjectOptions = [
    {
      value: "all",
      ar: "كل المواد المقررة",
      en: "All Curriculum Subjects",
    },
    ...subjects,
  ];

  const filteredCourses = useMemo(() => {
    const term = search.trim().toLowerCase();

    return courses.filter((course) => {
      const title = course.title[language].toLowerCase();
      const subject = course.subjectName[language].toLowerCase();
      const teacher = course.teacherName.toLowerCase();
      const description = course.description.toLowerCase();

      return (
        (!term ||
          title.includes(term) ||
          subject.includes(term) ||
          teacher.includes(term) ||
          description.includes(term)) &&
        (selectedSubject === "all" || course.subject === selectedSubject)
      );
    });
  }, [courses, language, search, selectedSubject]);

  const hasFilters = search.trim() !== "" || selectedSubject !== "all";

  const resetFilters = () => {
    setSearch("");
    setSelectedSubject("all");
  };

  const formatPrice = (price: string) =>
    `${Number(price).toLocaleString(isArabic ? "ar-EG" : "en-US")} ${
      isArabic ? "جنيه" : "EGP"
    }`;

  const academicLabel =
    studentStage && studentGrade
      ? isArabic
        ? `${studentStage === "secondary" ? "الثانوي" : "الإعدادي"} - الصف ${studentGrade}`
        : `${studentStage === "secondary" ? "Secondary" : "Preparatory"} - Grade ${studentGrade}`
      : null;

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-clip bg-background text-foreground"
    >
      <header className="sticky top-0 z-50 h-[72px] border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <Container className="flex h-full items-center justify-between">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-xl font-black text-[#172554]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#172554] text-lg text-white">
              E
            </span>
            EduHub
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href={isStudent ? "/student" : "/"}
              className="text-sm font-bold text-slate-600 transition hover:text-[#4338CA]"
            >
              {isStudent
                ? isArabic
                  ? "لوحة الطالب"
                  : "Student Dashboard"
                : t.home}
            </Link>
            <LanguageSwitcher variant="outline" />
          </div>
        </Container>
      </header>

      <section className="relative isolate flex min-h-[330px] items-center overflow-hidden bg-[#172554] py-14 text-white sm:min-h-[370px] sm:py-16">
        <div className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full bg-[#0FBAA6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -start-20 -z-10 h-80 w-80 rounded-full bg-[#4338CA]/20 blur-3xl" />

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
              {isStudent
                ? isArabic
                  ? "كورسات مناسبة لمنهجك الدراسي"
                  : "Courses matched to your curriculum"
                : t.eyebrow}
            </p>

            <h1 className="max-w-3xl text-[clamp(2rem,4vw,3.25rem)] font-black leading-[1.35] tracking-tight">
              {isStudent
                ? isArabic
                  ? "ابدأ رحلتك التعليمية"
                  : "Start Your Learning Journey"
                : t.title}
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
              {isStudent
                ? isArabic
                  ? "استكشف الكورسات المنشورة في المواد المقررة عليك، واختر الكورس المناسب ليك."
                  : "Explore published courses from your curriculum and find the right one for you."
                : t.description}
            </p>

            {academicLabel && (
              <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-white">
                <span>🎓</span>
                {academicLabel}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="min-h-[460px] py-12 sm:py-14">
        <Container>
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-[#172554] sm:text-2xl">
                {isArabic ? "الكورسات المتاحة" : "Available Courses"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {isArabic
                  ? `${filteredCourses.length} كورس متاح`
                  : `${filteredCourses.length} available courses`}
              </p>
            </div>
            {isStudent && (
              <Link href="/saved-courses" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100">
                {isArabic ? "♡ الكورسات المحفوظة" : "♡ Saved Courses"}
              </Link>
            )}
          </div>

          <div className="mb-10 grid grid-cols-1 items-end gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:gap-6 sm:p-6">
            <div className="flex min-w-0 flex-col gap-2">
              <label
                htmlFor="course-search"
                className="text-sm font-bold text-[#172554]"
              >
                {t.search}
              </label>
              <input
                id="course-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.placeholder}
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#172554] outline-none transition placeholder:text-slate-400 focus:border-[#0FBAA6] focus:bg-white focus:ring-4 focus:ring-[#0FBAA6]/10"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <label
                htmlFor="course-subject"
                className="text-sm font-bold text-[#172554]"
              >
                {t.subject}
              </label>
              <select
                id="course-subject"
                value={selectedSubject}
                onChange={(event) => setSelectedSubject(event.target.value)}
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#172554] outline-none transition focus:border-[#0FBAA6] focus:bg-white focus:ring-4 focus:ring-[#0FBAA6]/10"
              >
                {subjectOptions.map((subject) => (
                  <option key={subject.value} value={subject.value}>
                    {isArabic ? subject.ar : subject.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <article
                  key={course.id}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#172554] to-[#3730A3] p-6 text-white">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-3xl">
                      {course.subjectIcon || "📚"}
                    </span>

                    {isStudent && (
                      <SavedCourseButton courseId={course.id} isSaved={course.isSaved} compact isArabic={isArabic} />
                    )}

                    {isStudent && course.isEnrolled && (
                      <span className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-xs font-bold text-emerald-200">
                        {isArabic ? "مسجل بالفعل" : "Enrolled"}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <span className="mb-3 inline-flex w-fit rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                      {course.subjectName[language]}
                    </span>

                    <h3 className="text-lg font-black leading-8 text-[#172554]">
                      {course.title[language]}
                    </h3>

                    <p className="mt-2 line-clamp-3 min-h-[66px] text-sm leading-6 text-slate-500">
                      {course.description ||
                        (isArabic
                          ? "لا يوجد وصف للكورس حاليًا."
                          : "No course description available.")}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-500">
                          {isArabic ? "المدرس" : "Teacher"}
                        </span>
                        <span className="font-bold text-[#172554]">
                          {course.teacherName}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-500">
                          {isArabic ? "عدد الدروس" : "Lessons"}
                        </span>
                        <span className="font-bold text-[#172554]">
                          {course.lessonCount}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-500">
                          {isArabic ? "السعر" : "Price"}
                        </span>
                        <span className="font-extrabold text-[#4338CA]">
                          {formatPrice(course.price)}
                        </span>
                      </div>
                    </div>

                    {isStudent && enrollmentMode === "FREE" && (
                      <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-800">
                        {isArabic
                          ? "التسجيل مجاني حاليًا خلال فترة التجربة."
                          : "Enrollment is currently free during testing."}
                      </p>
                    )}

                    <Link
                      href={`/courses/${course.id}`}
                      className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
                    >
                      {course.isEnrolled
                        ? isArabic
                          ? "متابعة الكورس"
                          : "Continue Course"
                        : isArabic
                          ? "عرض تفاصيل الكورس"
                          : "View Course Details"}
                      <span aria-hidden="true">{isArabic ? "←" : "→"}</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
                📚
              </span>

              <h3 className="text-xl font-black text-[#172554]">
                {hasFilters
                  ? t.filteredTitle
                  : isStudent
                    ? isArabic
                      ? "لا توجد كورسات متاحة لمنهجك حاليًا"
                      : "No courses available for your curriculum yet"
                    : t.emptyTitle}
              </h3>

              <p className="mt-3 max-w-lg text-sm leading-7 text-slate-500">
                {hasFilters
                  ? t.filteredDescription
                  : isStudent
                    ? isArabic
                      ? "هنعرض هنا الكورسات بمجرد نشر المدرسين لكورسات في مواد صفك الدراسي."
                      : "Courses will appear here once teachers publish courses for your grade and subjects."
                    : t.emptyDescription}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="interactive-button mt-6 rounded-xl bg-[#172554] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#3730A3]"
                >
                  {t.reset}
                </button>
              )}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              href={isStudent ? "/student" : "/"}
              className="text-sm font-bold text-[#4338CA] transition hover:text-[#3730A3]"
            >
              {isStudent
                ? isArabic
                  ? "العودة إلى لوحة الطالب"
                  : "Back to Student Dashboard"
                : t.back}
            </Link>
          </div>
        </Container>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        <Container>
          © {new Date().getFullYear()} EduHub. {t.footer}
        </Container>
      </footer>
    </main>
  );
}
