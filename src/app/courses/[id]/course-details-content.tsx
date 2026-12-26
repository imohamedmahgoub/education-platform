"use client";

import Link from "next/link";
import { enrollInCourseAction } from "@/lib/auth/student-course-actions";
import { useLanguage } from "../../language-provider";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Container } from "@/components/layout/Container";
import CourseReviewSection from "./course-review-section";
import MessageTeacherButton from "./message-teacher-button";

type Course = {
  id: string;
  title: string;
  description: string;
  price: string;
  stage: string;
  grade: string;
  subject: {
    slug: string;
    nameAr: string;
    nameEn: string;
    icon: string;
  };
  teacher: {
    name: string;
    bio: string;
    avatarUrl: string | null;
    qualification: string;
    experienceYears: number | null;
  };
  lessonCount: number;
  createdAt: string;
};

type Props = {
  course: Course;
  viewerRole: "STUDENT" | "TEACHER" | "ADMIN";
  isEnrolled: boolean;
  enrollmentStatus: string | null;
  reviews: { id: string; rating: number; comment: string | null; studentName: string; createdAt: string }[];
  reviewAverage: number;
  reviewCount: number;
  existingRating: number | null;
};

import SubjectBackground from "@/components/shared/SubjectBackground";
import { getSubjectTheme } from "@/lib/subject-theme";

export default function CourseDetailsContent({
  course,
  viewerRole,
  isEnrolled,
  enrollmentStatus,
  reviews,
  reviewAverage,
  reviewCount,
  existingRating,
}: Props) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const isStudent = viewerRole === "STUDENT";

  const formatPrice = (price: string) =>
    `${Number(price).toLocaleString(isArabic ? "ar-EG" : "en-US")} ${
      isArabic ? "جنيه" : "EGP"
    }`;

  const stageLabel =
    course.stage === "secondary"
      ? isArabic
        ? "المرحلة الثانوية"
        : "Secondary Stage"
      : isArabic
        ? "المرحلة الإعدادية"
        : "Preparatory Stage";

  const gradeNames: Record<string, { ar: string; en: string }> = {
    "1": { ar: "الأول", en: "First" },
    "2": { ar: "الثاني", en: "Second" },
    "3": { ar: "الثالث", en: "Third" },
  };

  const grade = gradeNames[course.grade] ?? gradeNames["1"];

  const gradeLabel = isArabic
    ? `${grade.ar} ${course.stage === "secondary" ? "الثانوي" : "الإعدادي"}`
    : `${grade.en} ${course.stage === "secondary" ? "Secondary" : "Preparatory"}`;

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="subject-page min-h-screen bg-background text-foreground"
    >
      <SubjectBackground slug={course.subject.slug} />
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <Container className="flex h-[72px] items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#08736f] text-xl font-black text-white">
              E
            </span>
            <span className="text-xl font-black">EduHub</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href={isStudent ? "/student" : "/"}
              className="text-sm font-bold text-[#08736f]"
            >
              {isStudent
                ? isArabic
                  ? "لوحة الطالب"
                  : "Student Dashboard"
                : isArabic
                  ? "الرئيسية"
                  : "Home"}
            </Link>
            <LanguageSwitcher variant="outline" />
          </div>
        </Container>
      </header>

      <Container className="py-8 sm:py-10">
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-400">
          <Link href="/" className="hover:text-[#08736f]">
            {isArabic ? "الرئيسية" : "Home"}
          </Link>
          <span>/</span>
          <Link href="/courses" className="hover:text-[#08736f]">
            {isArabic ? "الكورسات" : "Courses"}
          </Link>
          <span>/</span>
          <span className="text-[#08736f]">{course.title}</span>
        </nav>

        {enrollmentStatus === "success" && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm font-bold leading-7 text-emerald-800">
            {isArabic
              ? "تم تسجيلك في الكورس بنجاح! تقدر تتابعه من لوحة الطالب."
              : "You have successfully enrolled in this course! You can access it from your student dashboard."}
          </div>
        )}

        {enrollmentStatus === "already" && (
          <div className="mb-6 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm font-bold leading-7 text-teal-800">
            {isArabic
              ? "أنت مسجل بالفعل في الكورس ده."
              : "You are already enrolled in this course."}
          </div>
        )}

        <section style={getSubjectTheme(course.subject.slug)?.hero} className="subject-hero overflow-hidden rounded-3xl bg-gradient-to-br from-[#123534] to-[#05504d] p-7 text-white shadow-xl shadow-teal-950/10 sm:p-12">
          <div className="max-w-3xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-4xl">
              {course.subject.icon || "📚"}
            </div>

            <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/10 px-4 py-2">
                {isArabic ? course.subject.nameAr : course.subject.nameEn}
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                {stageLabel}
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                {gradeLabel}
              </span>
            </div>

            <h1 className="mt-6 text-3xl font-black leading-tight sm:text-5xl">
              {course.title}
            </h1>

            <p className="mt-5 max-w-2xl whitespace-pre-line text-base leading-8 text-teal-100">
              {course.description ||
                (isArabic
                  ? "لا يوجد وصف للكورس حاليًا."
                  : "No course description available.")}
            </p>
          </div>
        </section>

        <div className="mt-8 grid items-start gap-7 lg:grid-cols-[1fr_350px]">
          <section className="space-y-7">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-black">
                {isArabic ? "عن الكورس" : "About This Course"}
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-600">
                {course.description ||
                  (isArabic
                    ? "سيتم إضافة تفاصيل الكورس قريبًا."
                    : "Course details will be added soon.")}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-2xl">🎥</span>
                  <p className="mt-2 text-xl font-black">
                    {course.lessonCount}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {isArabic ? "درس مسجل" : "Recorded lessons"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <span className="text-2xl">📚</span>
                  <p className="mt-2 text-sm font-black">
                    {isArabic ? course.subject.nameAr : course.subject.nameEn}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {isArabic ? "المادة" : "Subject"}
                  </p>
                </div>

                <div className="col-span-2 rounded-xl bg-slate-50 p-4 sm:col-span-1">
                  <span className="text-2xl">🎓</span>
                  <p className="mt-2 text-sm font-black">{gradeLabel}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {isArabic ? "الصف الدراسي" : "Grade"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-black">
                {isArabic ? "عن المدرس" : "About the Teacher"}
              </h2>

              <div className="mt-6 flex items-start gap-4">
                {course.teacher.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={course.teacher.avatarUrl}
                    alt={course.teacher.name}
                    className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-3xl">
                    👨‍🏫
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold">
                    {course.teacher.name}
                  </h3>
                  {course.teacher.qualification && (
                    <p className="mt-1 text-sm text-[#08736f]">
                      {course.teacher.qualification}
                    </p>
                  )}
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {course.teacher.bio ||
                      (isArabic
                        ? "مدرس معتمد على EduHub."
                        : "Approved EduHub teacher.")}
                  </p>
                  {course.teacher.experienceYears !== null && (
                    <p className="mt-3 text-xs font-bold text-slate-500">
                      {isArabic
                        ? `${course.teacher.experienceYears} سنة خبرة`
                        : `${course.teacher.experienceYears} years of experience`}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <CourseReviewSection courseId={course.id} reviews={reviews} average={reviewAverage} count={reviewCount} canReview={isStudent && isEnrolled} existingRating={existingRating} />
          </section>

          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/60">
              <p className="text-sm font-bold text-slate-500">
                {isArabic ? "سعر الكورس" : "Course Price"}
              </p>
              <p className="mt-2 text-3xl font-black text-[#08736f]">
                {formatPrice(course.price)}
              </p>

              {isStudent && (
                <div className="mt-5 rounded-xl bg-amber-50 p-3 text-xs font-semibold leading-6 text-amber-800">
                  {isArabic
                    ? "التسجيل مجاني مؤقتًا خلال فترة التجربة. السعر المعروض هو السعر المحدد للكورس."
                    : "Enrollment is temporarily free during testing. The displayed amount is the course's set price."}
                </div>
              )}

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">
                    {isArabic ? "عدد الدروس المسجلة" : "Recorded lessons"}
                  </span>
                  <strong>{course.lessonCount}</strong>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">
                    {isArabic ? "المدرس" : "Teacher"}
                  </span>
                  <strong className="text-end">{course.teacher.name}</strong>
                </div>
              </div>

              {isStudent && isEnrolled ? (
                <div className="mt-4"><MessageTeacherButton courseId={course.id} label={isArabic ? "راسل المدرس" : "Message teacher"} /></div>
              ) : null}

              {isStudent && isEnrolled ? (
                <Link
                  href={`/learn/${course.id}`}
                  className="mt-7 flex min-h-12 items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-700"
                >
                  {isArabic ? "استكمال التعلم" : "Continue Learning"}
                </Link>
              ) : isStudent ? (
                <form action={enrollInCourseAction} className="mt-7">
                  <input type="hidden" name="courseId" value={course.id} />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#08736f] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-teal-700/20 transition hover:-translate-y-0.5 hover:bg-teal-800"
                  >
                    {isArabic ? "سجل في الكورس مجانًا" : "Enroll for Free"}
                  </button>
                </form>
              ) : (
                <p className="mt-7 rounded-xl bg-slate-50 p-4 text-center text-xs font-semibold leading-6 text-slate-500">
                  {isArabic
                    ? "التسجيل في الكورسات متاح للطلاب فقط."
                    : "Course enrollment is available to students only."}
                </p>
              )}

              <Link
                href="/courses"
                className="mt-4 flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                {isArabic ? "العودة للكورسات" : "Back to Courses"}
              </Link>
            </div>
          </aside>
        </div>
      </Container>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        <Container>
          © {new Date().getFullYear()} EduHub.{" "}
          {isArabic ? "جميع الحقوق محفوظة." : "All rights reserved."}
        </Container>
      </footer>
    </main>
  );
}
