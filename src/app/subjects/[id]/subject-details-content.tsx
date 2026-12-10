"use client";

import Link from "next/link";
import { useLanguage } from "../../language-provider";

type Props = {
  subjectId: string;
  stage: string;
  grade: string;
  system: string;
  track: string;
};

const subjects: Record<
  string,
  { ar: string; en: string; icon: string; descriptionAr: string; descriptionEn: string }
> = {
  arabic: {
    ar: "اللغة العربية",
    en: "Arabic Language",
    icon: "📖",
    descriptionAr: "طوّر مهاراتك في القراءة والنصوص والنحو والتعبير.",
    descriptionEn: "Develop your reading, literature, grammar and writing skills.",
  },
  english: {
    ar: "اللغة الإنجليزية",
    en: "English Language",
    icon: "🔤",
    descriptionAr: "طوّر مهارات اللغة الإنجليزية في القراءة والكتابة والاستماع.",
    descriptionEn: "Improve your English reading, writing and listening skills.",
  },
  math: {
    ar: "الرياضيات",
    en: "Mathematics",
    icon: "📐",
    descriptionAr: "افهم المفاهيم الرياضية وتدرّب على حل المسائل خطوة بخطوة.",
    descriptionEn: "Understand mathematical concepts and practice problem-solving.",
  },
  science: {
    ar: "العلوم",
    en: "Science",
    icon: "🔬",
    descriptionAr: "اكتشف المفاهيم العلمية وتعرّف على العالم من حولك.",
    descriptionEn: "Explore scientific concepts and understand the world around you.",
  },
  social: {
    ar: "الدراسات الاجتماعية",
    en: "Social Studies",
    icon: "🌍",
    descriptionAr: "تعرّف على التاريخ والجغرافيا والمجتمع.",
    descriptionEn: "Explore history, geography and society.",
  },
  religion: {
    ar: "التربية الدينية",
    en: "Religious Education",
    icon: "📚",
    descriptionAr: "تابع دروس التربية الدينية والمفاهيم المقررة.",
    descriptionEn: "Explore the lessons and concepts in religious education.",
  },
  ict: {
    ar: "الكمبيوتر وتكنولوجيا المعلومات",
    en: "ICT",
    icon: "💻",
    descriptionAr: "تعرّف على أساسيات الكمبيوتر وتكنولوجيا المعلومات.",
    descriptionEn: "Learn computer fundamentals and information technology.",
  },
  history: {
    ar: "التاريخ",
    en: "History",
    icon: "🏛️",
    descriptionAr: "ادرس الأحداث التاريخية وافهم تأثيرها عبر الزمن.",
    descriptionEn: "Study historical events and understand their impact over time.",
  },
  "integrated-science": {
    ar: "العلوم المتكاملة",
    en: "Integrated Science",
    icon: "🔬",
    descriptionAr: "اربط بين فروع العلوم المختلفة لفهم الظواهر من حولك.",
    descriptionEn: "Connect different branches of science to understand natural phenomena.",
  },
  philosophy: {
    ar: "الفلسفة والمنطق",
    en: "Philosophy and Logic",
    icon: "💭",
    descriptionAr: "نمّي مهارات التفكير النقدي والاستدلال المنطقي.",
    descriptionEn: "Develop critical thinking and logical reasoning skills.",
  },
  "second-language": {
    ar: "اللغة الأجنبية الثانية",
    en: "Second Foreign Language",
    icon: "🌐",
    descriptionAr: "تعلّم مهارات اللغة الأجنبية الثانية.",
    descriptionEn: "Build your skills in a second foreign language.",
  },
  programming: {
    ar: "البرمجة والذكاء الاصطناعي",
    en: "Programming and AI",
    icon: "🤖",
    descriptionAr: "اكتشف أساسيات البرمجة ومفاهيم الذكاء الاصطناعي.",
    descriptionEn: "Explore programming fundamentals and artificial intelligence.",
  },
  pe: {
    ar: "التربية الرياضية",
    en: "Physical Education",
    icon: "⚽",
    descriptionAr: "تعرّف على موضوعات التربية الرياضية واللياقة البدنية.",
    descriptionEn: "Explore physical education and fitness topics.",
  },
  chemistry: {
    ar: "الكيمياء",
    en: "Chemistry",
    icon: "🧪",
    descriptionAr: "افهم تركيب المواد والتفاعلات الكيميائية.",
    descriptionEn: "Understand matter, its properties and chemical reactions.",
  },
  physics: {
    ar: "الفيزياء",
    en: "Physics",
    icon: "⚡",
    descriptionAr: "ادرس القوانين الفيزيائية وتطبيقاتها في الحياة.",
    descriptionEn: "Study physical laws and their real-world applications.",
  },
  biology: {
    ar: "الأحياء",
    en: "Biology",
    icon: "🧬",
    descriptionAr: "اكتشف الكائنات الحية وأجهزة الجسم والعمليات الحيوية.",
    descriptionEn: "Explore living organisms, body systems and biological processes.",
  },
  geography: {
    ar: "الجغرافيا",
    en: "Geography",
    icon: "🌍",
    descriptionAr: "ادرس الظواهر الجغرافية والبيئة والسكان.",
    descriptionEn: "Study geographical features, environments and populations.",
  },
  psychology: {
    ar: "علم النفس",
    en: "Psychology",
    icon: "🧠",
    descriptionAr: "تعرّف على السلوك الإنساني والعمليات النفسية.",
    descriptionEn: "Explore human behavior and psychological processes.",
  },
  statistics: {
    ar: "الإحصاء",
    en: "Statistics",
    icon: "📊",
    descriptionAr: "تعلّم تحليل البيانات وقراءة النتائج الإحصائية.",
    descriptionEn: "Learn to analyze data and interpret statistical results.",
  },
  "national-education": {
    ar: "التربية الوطنية",
    en: "National Education",
    icon: "🏛️",
    descriptionAr: "تعرّف على المواطنة والمجتمع والمؤسسات.",
    descriptionEn: "Explore citizenship, society and institutions.",
  },
  "financial-culture": {
    ar: "الثقافة المالية",
    en: "Financial Literacy",
    icon: "💰",
    descriptionAr: "اكتسب مفاهيم أساسية لفهم المال والتعاملات المالية.",
    descriptionEn: "Build essential knowledge about money and financial decisions.",
  },
  accounting: {
    ar: "المحاسبة",
    en: "Accounting",
    icon: "🧾",
    descriptionAr: "تعرّف على المبادئ الأساسية للمحاسبة.",
    descriptionEn: "Learn the fundamentals of accounting.",
  },
  "business-management": {
    ar: "إدارة الأعمال",
    en: "Business Management",
    icon: "📈",
    descriptionAr: "تعرّف على مبادئ الإدارة وتنظيم الأعمال.",
    descriptionEn: "Explore management principles and business organization.",
  },
};

export default function SubjectDetailsContent({
  subjectId,
  stage,
  grade,
  system,
  track,
}: Props) {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const subject = subjects[subjectId];

  const stageLabel =
    stage === "secondary"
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

  const backHref = `/subjects?stage=${stage}&grade=${grade}&system=${system}&track=${track}`;

  if (!subject) {
    return (
      <main dir={isArabic ? "rtl" : "ltr"} className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="text-center">
          <div className="text-5xl">📚</div>
          <h1 className="mt-5 text-2xl font-extrabold text-[#14213D]">
            {isArabic ? "المادة غير موجودة" : "Subject Not Found"}
          </h1>
          <Link href={backHref} className="mt-6 inline-flex rounded-xl bg-[#155EEF] px-6 py-3 font-bold text-white">
            {isArabic ? "العودة للمواد" : "Back to Subjects"}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#F8FAFC] text-[#14213D]">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF] text-xl font-black text-white">E</span>
            <span className="text-xl font-black text-[#14213D]">EduHub</span>
          </Link>
          <Link href={backHref} className="text-sm font-bold text-[#155EEF] transition hover:text-blue-700">
            {isArabic ? "العودة للمواد" : "Back to Subjects"}
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-400">
          <Link href="/" className="hover:text-[#155EEF]">
            {isArabic ? "الرئيسية" : "Home"}
          </Link>
          <span>/</span>
          <Link href={backHref} className="hover:text-[#155EEF]">
            {isArabic ? "المواد الدراسية" : "Subjects"}
          </Link>
          <span>/</span>
          <span className="text-[#155EEF]">{isArabic ? subject.ar : subject.en}</span>
        </nav>

        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#14213D] to-[#1E3A5F] p-7 text-white shadow-xl shadow-blue-950/10 sm:p-12">
          <div className="max-w-3xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-4xl">
              {subject.icon}
            </div>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/10 px-4 py-2">{stageLabel}</span>
              <span className="rounded-full bg-white/10 px-4 py-2">{gradeLabel}</span>
            </div>
            <h1 className="mt-5 text-3xl font-black sm:text-5xl">
              {isArabic ? subject.ar : subject.en}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-blue-100 sm:text-lg">
              {isArabic ? subject.descriptionAr : subject.descriptionEn}
            </p>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-6">
            <h2 className="text-2xl font-black">
              {isArabic ? "استكشف المادة" : "Explore This Subject"}
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              {isArabic
                ? "كل ما تحتاجه لتنظيم رحلتك التعليمية في مكان واحد."
                : "Everything you need to organize your learning journey in one place."}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: "🎥",
                title: isArabic ? "كورسات مسجلة" : "Recorded Courses",
                description: isArabic
                  ? "تابع شرح الدروس في الوقت الذي يناسبك."
                  : "Learn at your own pace with recorded lessons.",
              },
              {
                icon: "👨‍🏫",
                title: isArabic ? "مدرسون متخصصون" : "Expert Teachers",
                description: isArabic
                  ? "اكتشف المدرسين المتخصصين في المادة."
                  : "Discover teachers specializing in this subject.",
              },
              {
                icon: "📝",
                title: isArabic ? "مراجعة وتدريب" : "Practice & Revision",
                description: isArabic
                  ? "استعد للاختبارات من خلال المراجعة والتدريب."
                  : "Prepare for exams with revision and practice.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                  {item.icon}
                </span>
                <h3 className="mt-5 text-lg font-extrabold">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-500">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎓</span>
              <h2 className="text-xl font-black">
                {isArabic ? "مدرسو المادة" : "Subject Teachers"}
              </h2>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              {isArabic
                ? "سيتم عرض المدرسين المتاحين لهذه المادة بعد إطلاق نظام المدرسين."
                : "Available teachers will appear here once the teacher system is launched."}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📚</span>
              <h2 className="text-xl font-black">
                {isArabic ? "الكورسات المتاحة" : "Available Courses"}
              </h2>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              {isArabic
                ? "سيتم عرض الكورسات وأسعارها وتفاصيل الاشتراك هنا."
                : "Courses, pricing and enrollment details will appear here."}
            </p>
          </div>
        </section>

        <div className="mt-10 flex justify-center">
          <Link href={backHref} className="rounded-xl bg-[#155EEF] px-8 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700">
            {isArabic ? "العودة إلى المواد الدراسية" : "Back to All Subjects"}
          </Link>
        </div>
      </div>
    </main>
  );
}
