"use client";

import Logo from "@/components/shared/Logo";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../language-provider";
import { useTranslations } from "@/i18n";
import { Container } from "@/components/layout/Container";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import type { CourseEnrollmentMode } from "@/lib/courses/config";

type SubjectOption = {
  value: string;
  ar: string;
  en: string;
  icon: string;
  teacherCount: number;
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
  rating: number;
  reviewCount: number;
  isEnrolled: boolean;
};

type CoursesPageProps = {
  courses: Course[];
  subjects: SubjectOption[];
  viewerRole: "STUDENT" | "TEACHER" | "ADMIN";
  enrollmentMode: CourseEnrollmentMode;
  studentStage: string | null;
  studentGrade: string | null;
  initialSearch: string;
};

export default function CoursesPage({
  courses,
  subjects,
  viewerRole,
  enrollmentMode,
  studentStage,
  studentGrade,
  initialSearch,
}: CoursesPageProps) {
  const { language } = useLanguage();
  const t = useTranslations("courses");
  const isArabic = language === "ar";
  const isStudent = viewerRole === "STUDENT";

  const [search, setSearch] = useState(initialSearch);
  const [pickedSubject, setSelectedSubject] = useState("all");
  // The page keeps its state between visits, so the picked subject may no longer be on offer
  const selectedSubject = subjects.some((subject) => subject.value === pickedSubject) ? pickedSubject : "all";
  const [minRating, setMinRating] = useState(0);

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

    const matches = courses.filter((course) => {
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
        (selectedSubject === "all" || course.subject === selectedSubject) &&
        (!minRating || (course.reviewCount > 0 && course.rating >= minRating))
      );
    });

    // With a rating filter on, the best rated come first
    return minRating ? matches.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount) : matches;
  }, [courses, language, search, selectedSubject, minRating]);

  const hasFilters = search.trim() !== "" || selectedSubject !== "all" || minRating > 0;

  // Subjects that still have no published course get their own card
  const emptySubjects = useMemo(() => {
    const term = search.trim().toLowerCase();
    const withCourses = new Set(courses.map((course) => course.subject));

    // A subject without courses has no rating to match
    if (minRating) return [];

    return subjects.filter(
      (subject) =>
        !withCourses.has(subject.value) &&
        (!term || subject[language].toLowerCase().includes(term)) &&
        (selectedSubject === "all" || subject.value === selectedSubject),
    );
  }, [courses, subjects, language, search, selectedSubject, minRating]);

  const resetFilters = () => {
    setSearch("");
    setSelectedSubject("all");
    setMinRating(0);
  };

  const formatPrice = (price: string) =>
    `${Number(price).toLocaleString(isArabic ? "ar-EG-u-nu-latn" : "en-US")} ${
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
            className="flex shrink-0 items-center gap-2 text-xl font-black text-[#123534]"
          >
            <Logo className="h-11 w-11" />
            EduHub
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href={isStudent ? "/student" : "/"}
              className="text-sm font-bold text-slate-600 transition hover:text-[#08736f]"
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

      <section className="relative isolate flex min-h-[330px] items-center overflow-hidden bg-[#123534] py-14 text-white sm:min-h-[370px] sm:py-16">
        <div className="pointer-events-none absolute -end-24 -top-32 -z-10 h-80 w-80 rounded-full bg-[#0FBAA6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -start-20 -z-10 h-80 w-80 rounded-full bg-[#08736f]/20 blur-3xl" />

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
              <h2 className="text-xl font-black text-[#123534] sm:text-2xl">
                {isArabic ? "الكورسات المتاحة" : "Available Courses"}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {isArabic
                  ? `${filteredCourses.length} كورس متاح`
                  : `${filteredCourses.length} available courses`}
              </p>
            </div>
          </div>

          <div className="mb-10 grid grid-cols-1 items-end gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3 sm:gap-6 sm:p-6">
            <div className="flex min-w-0 flex-col gap-2">
              <label
                htmlFor="course-search"
                className="text-sm font-bold text-[#123534]"
              >
                {t.search}
              </label>
              <input
                id="course-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.placeholder}
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#123534] outline-none transition placeholder:text-slate-400 focus:border-[#0FBAA6] focus:bg-white focus:ring-4 focus:ring-[#0FBAA6]/10"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <label
                htmlFor="course-subject"
                className="text-sm font-bold text-[#123534]"
              >
                {t.subject}
              </label>
              <select
                id="course-subject"
                value={selectedSubject}
                onChange={(event) => setSelectedSubject(event.target.value)}
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#123534] outline-none transition focus:border-[#0FBAA6] focus:bg-white focus:ring-4 focus:ring-[#0FBAA6]/10"
              >
                {subjectOptions.map((subject) => (
                  <option key={subject.value} value={subject.value}>
                    {isArabic ? subject.ar : subject.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <label htmlFor="course-rating" className="text-sm font-bold text-[#123534]">
                {isArabic ? "التقييم" : "Rating"}
              </label>
              <select
                id="course-rating"
                value={minRating}
                onChange={(event) => setMinRating(Number(event.target.value))}
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-[#123534] outline-none transition focus:border-[#0FBAA6] focus:bg-white focus:ring-4 focus:ring-[#0FBAA6]/10"
              >
                <option value={0}>{isArabic ? "كل التقييمات" : "All ratings"}</option>
                {[4, 3, 2].map((stars) => (
                  <option key={stars} value={stars}>{isArabic ? `${stars} نجوم أو أكتر` : `${stars} stars and up`}</option>
                ))}
              </select>
            </div>
          </div>

          {filteredCourses.length + emptySubjects.length > 0 ? (
            <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <article
                  key={course.id}
                  className="course-card group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#123534] to-[#05504d] p-6 text-white">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-3xl">
                      {course.subjectIcon || "📚"}
                    </span>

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

                    <h3 className="text-lg font-black leading-8 text-[#123534]">
                      {course.title[language]}
                    </h3>

                    <p className="mt-1 flex items-center gap-1 text-sm font-bold text-slate-600">
                      <span aria-hidden="true" className="text-amber-500">★</span>
                      {course.reviewCount
                        ? `${course.rating.toFixed(1)} (${course.reviewCount})`
                        : isArabic ? "لا يوجد تقييم بعد" : "No ratings yet"}
                    </p>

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
                        <span className="font-bold text-[#123534]">
                          {course.teacherName}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-500">
                          {isArabic ? "عدد الدروس" : "Lessons"}
                        </span>
                        <span className="font-bold text-[#123534]">
                          {course.lessonCount}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-500">
                          {isArabic ? "السعر" : "Price"}
                        </span>
                        <span className="font-extrabold text-[#08736f]">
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
                      className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#08736f] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200"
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

              {emptySubjects.map((subject) => (
                <article
                  key={subject.value}
                  className="flex h-full flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-3xl">
                    {subject.icon || "📚"}
                  </span>
                  <h3 className="mt-4 text-lg font-black text-[#123534]">
                    {subject[language]}
                  </h3>
                  <p className="mt-3 rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-800">
                    {isArabic ? "لسه مفيش كورسات" : "No courses yet"}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-7 text-slate-500">
                    {subject.teacherCount === 0
                      ? isArabic
                        ? "لسه مفيش مدرسين للمادة دي. هنعرض الكورسات أول ما تنزل."
                        : "There are no teachers for this subject yet. Courses will appear here once published."
                      : isArabic
                        ? "فيه مدرسين للمادة دي، ولسه منشروش كورسات."
                        : "This subject has teachers, but they have not published courses yet."}
                  </p>
                  {isStudent && (
                    <Link
                      href={`/subjects/${subject.value}`}
                      className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-extrabold text-[#08736f] transition hover:border-[#0FBAA6]"
                    >
                      {isArabic ? "صفحة المادة" : "Subject Page"}
                    </Link>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-3xl">
                📚
              </span>

              <h3 className="text-xl font-black text-[#123534]">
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
                  className="interactive-button mt-6 rounded-xl bg-[#123534] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#05504d]"
                >
                  {t.reset}
                </button>
              )}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              href={isStudent ? "/student" : "/"}
              className="text-sm font-bold text-[#08736f] transition hover:text-[#05504d]"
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
