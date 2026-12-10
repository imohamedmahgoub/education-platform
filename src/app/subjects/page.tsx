
"use client";

import { useTranslations } from "@/i18n";

import { useMemo, useState } from "react";
import { useLanguage } from "../language-provider";
import Link from "next/link";

type Stage = "preparatory" | "secondary";
type Grade = "1" | "2" | "3";
type SecondarySystem = "general" | "baccalaureate";

type Subject = {
  id: string;
  ar: string;
  en: string;
  icon: string;
  category: "main" | "pass" | "activity";
};

const preparatorySubjects: Subject[] = [
  {
    id: "arabic",
    ar: "اللغة العربية",
    en: "Arabic Language",
    icon: "📖",
    category: "main",
  },
  {
    id: "english",
    ar: "اللغة الإنجليزية",
    en: "English Language",
    icon: "🔤",
    category: "main",
  },
  {
    id: "math",
    ar: "الرياضيات",
    en: "Mathematics",
    icon: "📐",
    category: "main",
  },
  {
    id: "science",
    ar: "العلوم",
    en: "Science",
    icon: "🔬",
    category: "main",
  },
  {
    id: "social",
    ar: "الدراسات الاجتماعية",
    en: "Social Studies",
    icon: "🌍",
    category: "main",
  },
  {
    id: "religion",
    ar: "التربية الدينية",
    en: "Religious Education",
    icon: "📚",
    category: "main",
  },
  {
    id: "ict",
    ar: "الكمبيوتر وتكنولوجيا المعلومات",
    en: "ICT",
    icon: "💻",
    category: "main",
  },
];

const secondaryGradeOne: Subject[] = [
  {
    id: "arabic",
    ar: "اللغة العربية",
    en: "Arabic Language",
    icon: "📖",
    category: "main",
  },
  {
    id: "english",
    ar: "اللغة الأجنبية الأولى",
    en: "First Foreign Language",
    icon: "🔤",
    category: "main",
  },
  {
    id: "history",
    ar: "التاريخ",
    en: "History",
    icon: "🏛️",
    category: "main",
  },
  {
    id: "math",
    ar: "الرياضيات",
    en: "Mathematics",
    icon: "📐",
    category: "main",
  },
  {
    id: "integrated-science",
    ar: "العلوم المتكاملة",
    en: "Integrated Science",
    icon: "🔬",
    category: "main",
  },
  {
    id: "philosophy",
    ar: "الفلسفة والمنطق",
    en: "Philosophy and Logic",
    icon: "💭",
    category: "main",
  },
  {
    id: "religion",
    ar: "التربية الدينية",
    en: "Religious Education",
    icon: "📚",
    category: "pass",
  },
  {
    id: "second-language",
    ar: "اللغة الأجنبية الثانية",
    en: "Second Foreign Language",
    icon: "🌐",
    category: "pass",
  },
  {
    id: "programming",
    ar: "البرمجة والذكاء الاصطناعي",
    en: "Programming and AI",
    icon: "🤖",
    category: "pass",
  },
  {
    id: "pe",
    ar: "التربية الرياضية",
    en: "Physical Education",
    icon: "⚽",
    category: "pass",
  },
];

const secondaryGradeTwoGeneral = {
  science: [
    "arabic",
    "english",
    "math",
    "history",
    "chemistry",
    "physics",
  ],
  literature: [
    "arabic",
    "english",
    "history",
    "geography",
    "psychology",
    "math",
  ],
};

const secondaryGradeThree = {
  science: [
    "arabic",
    "english",
    "biology",
    "chemistry",
    "physics",
  ],
  math: [
    "arabic",
    "english",
    "math",
    "chemistry",
    "physics",
  ],
  literature: [
    "arabic",
    "english",
    "history",
    "geography",
    "statistics",
  ],
};

const secondarySubjectLibrary: Record<string, Subject> = {
  arabic: {
    id: "arabic",
    ar: "اللغة العربية",
    en: "Arabic Language",
    icon: "📖",
    category: "main",
  },
  english: {
    id: "english",
    ar: "اللغة الأجنبية الأولى",
    en: "First Foreign Language",
    icon: "🔤",
    category: "main",
  },
  math: {
    id: "math",
    ar: "الرياضيات",
    en: "Mathematics",
    icon: "📐",
    category: "main",
  },
  history: {
    id: "history",
    ar: "التاريخ",
    en: "History",
    icon: "🏛️",
    category: "main",
  },
  chemistry: {
    id: "chemistry",
    ar: "الكيمياء",
    en: "Chemistry",
    icon: "🧪",
    category: "main",
  },
  physics: {
    id: "physics",
    ar: "الفيزياء",
    en: "Physics",
    icon: "⚛️",
    category: "main",
  },
  biology: {
    id: "biology",
    ar: "الأحياء",
    en: "Biology",
    icon: "🧬",
    category: "main",
  },
  geography: {
    id: "geography",
    ar: "الجغرافيا",
    en: "Geography",
    icon: "🌍",
    category: "main",
  },
  psychology: {
    id: "psychology",
    ar: "علم النفس والاجتماع",
    en: "Psychology and Sociology",
    icon: "🧠",
    category: "main",
  },
  statistics: {
    id: "statistics",
    ar: "الإحصاء",
    en: "Statistics",
    icon: "📊",
    category: "main",
  },
};

const secondaryPassSubjects: Subject[] = [
  {
    id: "religion",
    ar: "التربية الدينية",
    en: "Religious Education",
    icon: "📚",
    category: "pass",
  },
  {
    id: "second-language",
    ar: "اللغة الأجنبية الثانية",
    en: "Second Foreign Language",
    icon: "🌐",
    category: "pass",
  },
  {
    id: "pe",
    ar: "التربية الرياضية",
    en: "Physical Education",
    icon: "⚽",
    category: "pass",
  },
  {
    id: "national-education",
    ar: "التربية الوطنية",
    en: "National Education",
    icon: "🇪🇬",
    category: "pass",
  },
];

const baccalaureatePaths = {
  medicine: [
    {
      id: "physics",
      ar: "الفيزياء",
      en: "Physics",
      icon: "⚛️",
      category: "main" as const,
    },
    {
      id: "math",
      ar: "الرياضيات",
      en: "Mathematics",
      icon: "📐",
      category: "main" as const,
    },
  ],
  engineering: [
    {
      id: "chemistry",
      ar: "الكيمياء",
      en: "Chemistry",
      icon: "🧪",
      category: "main" as const,
    },
    {
      id: "programming",
      ar: "البرمجة والذكاء الاصطناعي",
      en: "Programming and AI",
      icon: "🤖",
      category: "main" as const,
    },
  ],
  business: [
    {
      id: "accounting",
      ar: "المحاسبة",
      en: "Accounting",
      icon: "🧾",
      category: "main" as const,
    },
    {
      id: "business-management",
      ar: "إدارة الأعمال",
      en: "Business Management",
      icon: "💼",
      category: "main" as const,
    },
  ],
  arts: [
    {
      id: "psychology",
      ar: "علم النفس",
      en: "Psychology",
      icon: "🧠",
      category: "main" as const,
    },
    {
      id: "second-language",
      ar: "اللغة الأجنبية الثانية",
      en: "Second Foreign Language",
      icon: "🌐",
      category: "main" as const,
    },
  ],
};

const baccalaureateCommon: Subject[] = [
  {
    id: "arabic",
    ar: "اللغة العربية",
    en: "Arabic Language",
    icon: "📖",
    category: "main",
  },
  {
    id: "english",
    ar: "اللغة الأجنبية الأولى",
    en: "First Foreign Language",
    icon: "🔤",
    category: "main",
  },
  {
    id: "history",
    ar: "التاريخ",
    en: "History",
    icon: "🏛️",
    category: "main",
  },
  {
    id: "financial-culture",
    ar: "الثقافة المالية",
    en: "Financial Literacy",
    icon: "💰",
    category: "pass",
  },
];

const gradeLabels: Record<Grade, { ar: string; en: string }> = {
  "1": { ar: "الأول", en: "First" },
  "2": { ar: "الثاني", en: "Second" },
  "3": { ar: "الثالث", en: "Third" },
};

export default function SubjectsPage() {
  const { language, setLanguage } = useLanguage();
  const [stage, setStage] = useState<Stage>("preparatory");
  const [grade, setGrade] = useState<Grade>("1");
  const [secondarySystem, setSecondarySystem] =
    useState<SecondarySystem>("general");
  const [track, setTrack] = useState("science");

  const isArabic = language === "ar";
  const t = useTranslations("subjects");

  const subjects = useMemo(() => {
    if (stage === "preparatory") {
      return preparatorySubjects;
    }

    if (grade === "1") {
      return secondaryGradeOne;
    }

    if (grade === "2" && secondarySystem === "baccalaureate") {
      return [
        ...baccalaureateCommon,
        ...(baccalaureatePaths[
          track as keyof typeof baccalaureatePaths
        ] || baccalaureatePaths.medicine),
      ];
    }

    if (grade === "2") {
      const ids =
        secondaryGradeTwoGeneral[
          track as keyof typeof secondaryGradeTwoGeneral
        ] || secondaryGradeTwoGeneral.science;

      return [
        ...ids.map((id) => secondarySubjectLibrary[id]),
        ...secondaryPassSubjects,
      ];
    }

    const ids =
      secondaryGradeThree[
        track as keyof typeof secondaryGradeThree
      ] || secondaryGradeThree.science;

    return [
      ...ids.map((id) => secondarySubjectLibrary[id]),
      ...secondaryPassSubjects,
    ];
  }, [stage, grade, secondarySystem, track]);

  const mainSubjects = subjects.filter(
    (subject) => subject.category === "main"
  );

  const passSubjects = subjects.filter(
    (subject) => subject.category === "pass"
  );

  const activitySubjects = subjects.filter(
    (subject) => subject.category === "activity"
  );

  const changeStage = (nextStage: Stage) => {
    setStage(nextStage);
    setGrade("1");
    setSecondarySystem("general");
    setTrack("science");
  };

  const changeGrade = (nextGrade: Grade) => {
    setGrade(nextGrade);
    setTrack("science");
  };

  const changeSystem = (nextSystem: SecondarySystem) => {
    setSecondarySystem(nextSystem);
    setTrack("science");
  };

  const getGradeLabel = (value: Grade) => {
    const label = gradeLabels[value];
    const stageLabel =
      stage === "preparatory" ? t.prep : t.sec;

    return `${isArabic ? label.ar : label.en} ${stageLabel}`;
  };

  const renderSubjectCard = (subject: Subject, index: number) => (
    <Link
      key={subject.id}
      href={`/subjects/${subject.id}?stage=${stage}&grade=${grade}&system=${secondarySystem}&track=${track}`}
      className="group flex min-h-[175px] flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl transition group-hover:bg-blue-100">
          {subject.icon}
        </span>

        <span className="text-xs font-bold text-slate-300">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <h3 className="mt-5 text-base font-extrabold text-[#14213D] transition group-hover:text-[#155EEF] sm:text-lg">
        {isArabic ? subject.ar : subject.en}
      </h3>

      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="text-xs font-semibold text-slate-400">
          {t.explore}
        </span>

        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-[#155EEF] transition group-hover:bg-[#155EEF] group-hover:text-white">
          {isArabic ? "←" : "→"}
        </span>
      </div>
    </Link>
  );

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#14213D]"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF] text-xl font-black text-white">
              E
            </span>

            <span className="text-xl font-extrabold text-[#14213D]">
              Edu<span className="text-[#155EEF]">Hub</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden text-sm font-semibold text-slate-500 transition hover:text-[#155EEF] sm:block"
            >
              {t.home}
            </Link>

            <button
              type="button"
              onClick={() =>
                setLanguage(language === "ar" ? "en" : "ar")
              }
              className="interactive-button rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#155EEF] transition hover:bg-blue-50"
            >
              {isArabic ? "EN" : "عربي"}
            </button>
          </div>
        </div>
      </header>

      {/* Page Intro */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#14213D] via-[#173D70] to-[#155EEF]">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-blue-100">
              <span className="h-2 w-2 rounded-full bg-[#00D4C7]" />
              {t.curriculum}
            </div>

            <h1 className="text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
              {t.pageTitle}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-8 text-blue-100 sm:text-base">
              {t.pageDescription}
            </p>

            <div className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-xs font-semibold text-white sm:text-sm">
              <span>📅</span>
              {t.academicYear}
            </div>
          </div>
        </div>
      </section>

      {/* Selection Area */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Stage Selection */}
        <div>
          <div className="mb-5">
            <h2 className="text-xl font-black text-[#14213D] sm:text-2xl">
              {t.stageTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => changeStage("preparatory")}
              className={`interactive-button flex items-center gap-4 rounded-2xl border p-5 text-start transition sm:p-6 ${
                stage === "preparatory"
                  ? "border-[#155EEF] bg-blue-50 shadow-md shadow-blue-100"
                  : "border-slate-200 bg-white hover:border-blue-200"
              }`}
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-2xl">
                🎒
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-base font-extrabold text-[#14213D] sm:text-lg">
                  {t.preparatory}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {isArabic
                    ? "من الصف الأول إلى الثالث الإعدادي"
                    : "Grades 1 to 3 Preparatory"}
                </span>
              </span>

              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  stage === "preparatory"
                    ? "border-[#155EEF] bg-[#155EEF] text-white"
                    : "border-slate-300"
                }`}
              >
                {stage === "preparatory" ? "✓" : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={() => changeStage("secondary")}
              className={`interactive-button flex items-center gap-4 rounded-2xl border p-5 text-start transition sm:p-6 ${
                stage === "secondary"
                  ? "border-[#155EEF] bg-blue-50 shadow-md shadow-blue-100"
                  : "border-slate-200 bg-white hover:border-blue-200"
              }`}
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                🎓
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-base font-extrabold text-[#14213D] sm:text-lg">
                  {t.secondary}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {isArabic
                    ? "من الصف الأول إلى الثالث الثانوي"
                    : "Grades 1 to 3 Secondary"}
                </span>
              </span>

              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  stage === "secondary"
                    ? "border-[#155EEF] bg-[#155EEF] text-white"
                    : "border-slate-300"
                }`}
              >
                {stage === "secondary" ? "✓" : ""}
              </span>
            </button>
          </div>
        </div>

        {/* Grade Selection */}
        <div className="mt-10">
          <h2 className="mb-5 text-xl font-black text-[#14213D] sm:text-2xl">
            {t.gradeTitle}
          </h2>

          <div className="grid grid-cols-3 gap-3">
            {(["1", "2", "3"] as Grade[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => changeGrade(value)}
                className={`interactive-button rounded-2xl border px-2 py-4 text-center transition sm:py-5 ${
                  grade === value
                    ? "border-[#155EEF] bg-[#155EEF] text-white shadow-lg shadow-blue-200"
                    : "border-slate-200 bg-white text-[#14213D] hover:border-blue-300"
                }`}
              >
                <span className="block text-lg font-black sm:text-xl">
                  {getGradeLabel(value)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Secondary System */}
        {stage === "secondary" && grade === "2" && (
          <div className="mt-10">
            <h2 className="mb-5 text-xl font-black text-[#14213D] sm:text-2xl">
              {t.systemTitle}
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  ["general", t.general],
                  ["baccalaureate", t.baccalaureate],
                ] as [SecondarySystem, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => changeSystem(value)}
                  className={`interactive-button rounded-2xl border p-5 text-start font-bold transition ${
                    secondarySystem === value
                      ? "border-[#155EEF] bg-blue-50 text-[#155EEF]"
                      : "border-slate-200 bg-white text-[#14213D]"
                  }`}
                >
                  {label}
                  <span className="mt-2 block text-xs font-medium text-slate-500">
                    {value === "general"
                      ? isArabic
                        ? "نظام الثانوية العامة"
                        : "General Secondary System"
                      : isArabic
                        ? "نظام البكالوريا المصرية"
                        : "Egyptian Baccalaureate System"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Track Selection */}
        {stage === "secondary" && (grade === "3" || (grade === "2" && secondarySystem === "general")) && (
          <div className="mt-10">
            <h2 className="mb-5 text-xl font-black text-[#14213D] sm:text-2xl">
              {t.trackTitle}
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(
                [
                  ["science", t.science],
                  ["math", t.math],
                  ["literature", t.literature],
                ] as [string, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTrack(value)}
                  className={`interactive-button rounded-2xl border p-4 text-center font-bold transition ${
                    track === value
                      ? "border-[#155EEF] bg-blue-50 text-[#155EEF]"
                      : "border-slate-200 bg-white text-[#14213D]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage === "secondary" && grade === "2" && secondarySystem === "baccalaureate" && (
          <div className="mt-10">
            <h2 className="mb-5 text-xl font-black text-[#14213D] sm:text-2xl">
              {t.trackTitle}
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  ["medicine", t.medicine],
                  ["engineering", t.engineering],
                  ["business", t.business],
                  ["arts", t.arts],
                ] as [string, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTrack(value)}
                  className={`interactive-button rounded-2xl border p-5 text-start font-bold transition ${
                    track === value
                      ? "border-[#155EEF] bg-blue-50 text-[#155EEF]"
                      : "border-slate-200 bg-white text-[#14213D]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Subjects */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 text-sm font-bold text-[#155EEF]">
              {stage === "preparatory" ? t.preparatory : t.secondary}
              {" / "}
              {getGradeLabel(grade)}
            </div>

            <h2 className="text-2xl font-black text-[#14213D] sm:text-3xl">
              {t.subjectsTitle}
            </h2>

            <p className="mt-2 text-sm leading-7 text-slate-500">
              {t.subjectsDescription}
            </p>
          </div>

          <span className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-[#155EEF]">
            {subjects.length} {t.subjectCount}
          </span>
        </div>

        {mainSubjects.length > 0 && (
          <div className="mb-9">
            <h3 className="mb-5 flex items-center gap-2 text-lg font-extrabold text-[#14213D]">
              <span className="h-6 w-1.5 rounded-full bg-[#155EEF]" />
              {t.mainSubjects}
            </h3>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {mainSubjects.map(renderSubjectCard)}
            </div>
          </div>
        )}

        {passSubjects.length > 0 && (
          <div className="mb-9">
            <h3 className="mb-5 flex items-center gap-2 text-lg font-extrabold text-[#14213D]">
              <span className="h-6 w-1.5 rounded-full bg-[#00A6A6]" />
              {t.passSubjects}
            </h3>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {passSubjects.map(renderSubjectCard)}
            </div>
          </div>
        )}

        {activitySubjects.length > 0 && (
          <div>
            <h3 className="mb-5 flex items-center gap-2 text-lg font-extrabold text-[#14213D]">
              <span className="h-6 w-1.5 rounded-full bg-[#F4A261]" />
              {t.activities}
            </h3>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {activitySubjects.map(renderSubjectCard)}
            </div>
          </div>
        )}

        {subjects.length === 0 && (
          <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center text-slate-500">
            {t.empty}
          </div>
        )}

        {/* Curriculum Note */}
        <div className="mt-12 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
          <span className="text-xl">ℹ️</span>
          <p className="text-xs leading-7 text-slate-600 sm:text-sm">
            {t.note}
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0D172B] px-4 py-7 text-center text-xs text-slate-400 sm:text-sm">
        © 2026 EduHub. {isArabic ? "جميع الحقوق محفوظة." : "All rights reserved."}
      </footer>
    </main>
  );
}
