"use client";

import Link from "next/link";
import { useLanguage } from "../../language-provider";

type SubjectTeacher = {
  id: string;
  name: string;
  bio: string;
  avatarUrl: string | null;
};

type SubjectCourse = {
  id: string;
  title: string;
  description: string;
  price: string;
  teacherName: string;
  lessonCount: number;
};

type SubjectData = {
  slug: string;
  ar: string;
  en: string;
  icon: string;
  descriptionAr: string;
  descriptionEn: string;
  isAvailableForStudent: boolean;
  teachers: SubjectTeacher[];
  courses: SubjectCourse[];
};

type Props = {
  subject: SubjectData | null;
  stage: string;
  grade: string;
  system: string;
};

import SubjectBackground from "@/components/shared/SubjectBackground";
import { getSubjectTheme } from "@/lib/subject-theme";

export default function SubjectDetailsContent({
  subject,
  stage,
  grade,
}: Props) {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const dashboardHref = "/student";

  const stageLabel =
    stage === "SECONDARY".toLowerCase()
      ? isArabic ? "المرحلة الثانوية" : "Secondary Stage"
      : isArabic ? "المرحلة الإعدادية" : "Preparatory Stage";

  const gradeNames: Record<string, { ar: string; en: string }> = {
    "1": { ar: "الأول", en: "First" },
    "2": { ar: "الثاني", en: "Second" },
    "3": { ar: "الثالث", en: "Third" },
  };

  const gradeName = gradeNames[grade] ?? gradeNames["1"];
  const gradeLabel = isArabic
    ? `${gradeName.ar} ${stage === "secondary" ? "الثانوي" : "الإعدادي"}`
    : `${gradeName.en} ${stage === "secondary" ? "Secondary" : "Preparatory"}`;

  const formatPrice = (price: string) =>
    `${Number(price).toLocaleString(isArabic ? "ar-EG" : "en-US")} ${isArabic ? "جنيه" : "EGP"}`;

  if (!subject) {
    return (
      <main
        dir={isArabic ? "rtl" : "ltr"}
        className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4"
      >
        <div className="text-center">
          <div className="text-5xl">📚</div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#123534]">
            {isArabic ? "المادة غير موجودة" : "Subject Not Found"}
          </h1>
          <Link
            href={dashboardHref}
            className="mt-6 inline-flex rounded-xl bg-[#08736f] px-6 py-3 font-bold text-white"
          >
            {isArabic ? "العودة للوحة الطالب" : "Back to Dashboard"}
          </Link>
        </div>
      </main>
    );
  }

  if (!subject.isAvailableForStudent) {
    return (
      <main
        dir={isArabic ? "rtl" : "ltr"}
        className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4"
      >
        <div className="max-w-lg rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
          <div className="text-5xl">📚</div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#123534]">
            {isArabic ? "المادة غير مقررة لصفك الدراسي" : "Subject Not Available for Your Grade"}
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            {isArabic
              ? "المادة دي مش موجودة ضمن منهجك الدراسي الحالي."
              : "This subject is not included in your current curriculum."}
          </p>
          <Link
            href={dashboardHref}
            className="mt-6 inline-flex rounded-xl bg-[#08736f] px-6 py-3 font-bold text-white"
          >
            {isArabic ? "العودة للوحة الطالب" : "Back to Dashboard"}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="subject-page min-h-screen bg-[#F8FAFC] text-[#123534]"
    >
      <SubjectBackground slug={subject.slug} />
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#08736f] text-xl font-black text-white">
              E
            </span>
            <span className="text-xl font-black text-[#123534]">EduHub</span>
          </Link>
          <Link
            href={dashboardHref}
            className="text-sm font-bold text-[#08736f] transition hover:text-teal-800"
          >
            {isArabic ? "لوحة الطالب" : "Student Dashboard"}
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-400">
          <Link href="/" className="hover:text-[#08736f]">
            {isArabic ? "الرئيسية" : "Home"}
          </Link>
          <span>/</span>
          <Link href={dashboardHref} className="hover:text-[#08736f]">
            {isArabic ? "لوحة الطالب" : "Student Dashboard"}
          </Link>
          <span>/</span>
          <span className="text-[#08736f]">
            {isArabic ? subject.ar : subject.en}
          </span>
        </nav>

        <section style={getSubjectTheme(subject.slug)?.hero} className="subject-hero overflow-hidden rounded-3xl bg-gradient-to-br from-[#123534] to-[#1E3A5F] p-7 text-white shadow-xl shadow-teal-950/10 sm:p-12">
          <div className="max-w-3xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-4xl">
              {subject.icon}
            </div>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/10 px-4 py-2">
                {stageLabel}
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                {gradeLabel}
              </span>
            </div>
            <h1 className="mt-5 text-3xl font-black sm:text-5xl">
              {isArabic ? subject.ar : subject.en}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-teal-100 sm:text-lg">
              {isArabic ? subject.descriptionAr : subject.descriptionEn}
            </p>
          </div>
        </section>

        <section className="mt-12">
          <div className="mb-6">
            <h2 className="text-2xl font-black">
              {isArabic ? "الكورسات المتاحة" : "Available Courses"}
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              {isArabic
                ? "اكتشف الكورسات المنشورة والمتاحة لصفك الدراسي."
                : "Explore published courses available for your grade."}
            </p>
          </div>

          {subject.courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <span className="text-4xl">🎥</span>
              <h3 className="mt-4 text-lg font-extrabold">
                {isArabic ? "لسه مفيش كورسات متاحة" : "No Courses Available Yet"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {isArabic
                  ? "هنعرض الكورسات هنا بمجرد نشرها من المدرسين."
                  : "Courses will appear here once teachers publish them."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {subject.courses.map((course) => (
                <article
                  key={course.id}
                  className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-2xl">
                    🎥
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold">
                    {course.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-slate-500">
                    {course.description || (isArabic ? "لا يوجد وصف للكورس حاليًا." : "No course description available.")}
                  </p>
                  <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500">
                        {isArabic ? "المدرس" : "Teacher"}
                      </span>
                      <span className="font-bold">{course.teacherName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500">
                        {isArabic ? "عدد الدروس" : "Lessons"}
                      </span>
                      <span className="font-bold">{course.lessonCount}</span>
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
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
          <div className="mb-6">
            <h2 className="text-2xl font-black">
              {isArabic ? "مدرسو المادة" : "Subject Teachers"}
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              {isArabic
                ? "تعرف على المدرسين المعتمدين المتخصصين في المادة."
                : "Meet the approved teachers specializing in this subject."}
            </p>
          </div>

          {subject.teachers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <span className="text-4xl">👨‍🏫</span>
              <p className="mt-4 text-sm text-slate-500">
                {isArabic
                  ? "لا يوجد مدرسون معتمدون لهذه المادة حاليًا."
                  : "There are no approved teachers for this subject yet."}
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {subject.teachers.map((teacher) => (
                <article
                  key={teacher.id}
                  className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  {teacher.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={teacher.avatarUrl}
                      alt={teacher.name}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-teal-50 text-2xl">
                      👨‍🏫
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-extrabold">{teacher.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {teacher.bio || (isArabic ? "مدرس معتمد على EduHub" : "Approved EduHub teacher")}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="mt-12 flex justify-center">
          <Link
            href={dashboardHref}
            className="rounded-xl bg-[#08736f] px-8 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-teal-700/20 transition hover:-translate-y-0.5 hover:bg-teal-800"
          >
            {isArabic ? "العودة إلى لوحة الطالب" : "Back to Student Dashboard"}
          </Link>
        </div>
      </div>
    </main>
  );
}
