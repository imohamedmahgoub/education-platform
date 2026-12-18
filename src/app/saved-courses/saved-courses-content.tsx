"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-provider";
import { Container } from "@/components/layout/Container";
import { SavedCourseButton } from "@/app/courses/saved-course-button";

type SavedCourse = {
  id: string;
  title: string;
  description: string;
  price: string;
  subjectAr: string;
  subjectEn: string;
  subjectIcon: string;
  teacherName: string;
  lessonCount: number;
};

export function SavedCoursesContent({ courses }: { courses: SavedCourse[] }) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#F5F7FB] py-8 text-[#14213D]">
      <Container>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/student" className="text-sm font-bold text-indigo-700 hover:underline">
              {isArabic ? "لوحة الطالب" : "Student Dashboard"}
            </Link>
            <h1 className="mt-3 text-3xl font-black text-[#172554]">
              {isArabic ? "الكورسات المحفوظة" : "Saved Courses"}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isArabic ? "الكورسات اللي حفظتها علشان ترجع لها بسهولة." : "Courses you saved to come back to later."}
            </p>
          </div>
          <Link href="/courses" className="rounded-xl bg-[#4338CA] px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700">
            {isArabic ? "اكتشف كورسات" : "Explore Courses"}
          </Link>
        </div>

        {courses.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <article key={course.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-2xl">{course.subjectIcon || "📚"}</span>
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                    {isArabic ? course.subjectAr : course.subjectEn}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-black text-[#172554]">{course.title}</h2>
                <p className="mt-2 line-clamp-3 min-h-16 text-sm leading-6 text-slate-500">
                  {course.description || (isArabic ? "لا يوجد وصف للكورس حاليًا." : "No course description available.")}
                </p>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
                  <p className="text-slate-600">{isArabic ? "المدرس" : "Teacher"}: <strong>{course.teacherName}</strong></p>
                  <p className="text-slate-600">{isArabic ? "عدد الدروس" : "Lessons"}: <strong>{course.lessonCount}</strong></p>
                  <p className="font-extrabold text-indigo-700">{Number(course.price).toLocaleString(isArabic ? "ar-EG" : "en-US")} {isArabic ? "جنيه" : "EGP"}</p>
                </div>
                <div className="mt-auto grid gap-2 pt-5">
                  <Link href={`/courses/${course.id}`} className="rounded-xl bg-[#4338CA] px-4 py-3 text-center text-sm font-bold text-white hover:bg-indigo-700">
                    {isArabic ? "عرض الكورس" : "View Course"}
                  </Link>
                  <SavedCourseButton courseId={course.id} isSaved returnTo="/saved-courses" isArabic={isArabic} />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="text-4xl">♡</div>
            <h2 className="mt-4 text-xl font-black text-[#172554]">{isArabic ? "لسه مفيش كورسات محفوظة" : "No saved courses yet"}</h2>
            <p className="mt-2 text-sm text-slate-500">{isArabic ? "احفظ أي كورس يعجبك وهتلاقيه هنا." : "Save any course you like and it will appear here."}</p>
          </div>
        )}
      </Container>
    </main>
  );
}
