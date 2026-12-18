"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/app/language-provider";
import { logoutAction } from "@/lib/auth/actions";
import {
  updateTeacherApplicationAction,
  saveSubjectAction,
  deleteSubjectAction,
  saveCurriculumEntryAction,
  deleteCurriculumEntryAction,
  saveCourseAction,
  toggleCoursePublicationAction,
  deleteCourseAction,
  saveLiveSessionAction,
  updateLiveSessionStatusAction,
  deleteLiveSessionAction,
  deleteStudentAction,
  updateUserActiveStatusAction,
  markPasswordResetRequestReviewedAction,
} from "@/lib/auth/admin-actions";

type Stats = {
  users: number; students: number; teachers: number; pending: number;
  approved: number; rejected: number; subjects: number; courses: number;
  publishedCourses: number; pendingCourses: number; sessions: number; enrollments: number;
};
type Application = {
  id: string; bio: string | null; qualification: string | null;
  experienceYears: number | null; applicationStatus: string;
  user: { name: string; email: string | null; phone: string | null; createdAt: string };
  subjects: { nameAr: string; nameEn: string }[];
};
type Teacher = {
  id: string; applicationStatus: string; qualification: string | null;
  experienceYears: number | null; user: Application["user"];
  _count: { courses: number };
};
type User = {
  id: string; name: string; email: string | null; phone: string | null;
  role: string; isActive: boolean; createdAt: string;
  enrollments: { enrolledAt: string; course: { id: string; title: string; stage: string; grade: number; subject: { nameAr: string; nameEn: string }; teacher: { user: { name: string } } } }[];
  studentProfile: { stage: string; grade: number } | null;
  teacherProfile: { applicationStatus: string } | null;
};
type Subject = {
  id: string; slug: string; nameAr: string; nameEn: string; icon: string;
  descriptionAr: string; descriptionEn: string;
  _count: { teachers: number; courses: number; curriculum: number };
};
type CurriculumEntry = {
  id: string;
  subjectId: string;
  stage: string;
  grade: number;
  system: string;
  track: string;
  category: string;
  position: number;
  nameAr: string | null;
  nameEn: string | null;
  subject: { id: string; nameAr: string; nameEn: string; slug: string; icon: string };
};
type CurriculumGroup = {
  entry: CurriculumEntry;
  entries: CurriculumEntry[];
  tracks: string[];
};

const curriculumTrackOptions = [
  { value: "ALL", ar: "كل المسارات", en: "All tracks" },
  { value: "SCIENCE", ar: "علمي علوم", en: "Science" },
  { value: "MATH", ar: "علمي رياضة", en: "Mathematics" },
  { value: "LITERATURE", ar: "أدبي", en: "Literature" },
  { value: "MEDICINE", ar: "الطب", en: "Medicine" },
  { value: "ENGINEERING", ar: "الهندسة", en: "Engineering" },
  { value: "BUSINESS", ar: "الأعمال", en: "Business" },
  { value: "ARTS", ar: "الآداب", en: "Arts" },
];
type Course = {
  id: string; title: string; description: string | null; price: string;
  stage: string; grade: number; isPublished: boolean; createdAt: string;
  teacherId: string; subjectId: string;
  subject: { nameAr: string; nameEn: string };
  teacher: { user: { name: string } };
  _count: { lessons: number; enrollments: number; liveSessions: number };
};
type LiveSession = {
  id: string; title: string; startsAt: string; durationMinutes: number;
  status: string; meetingUrl: string | null; recordingUrl: string | null;
  courseId: string; course: { title: string };
};
type AuditLog = {
  id: string; actorId: string; actorName: string; actorEmail: string | null;
  action: string; entityType: string; entityId: string | null;
  description: string; createdAt: string;
};
type PasswordResetRequest = {
  id: string;
  status: string;
  createdAt: string;
  reviewedAt: string | null;
  user: { name: string; email: string | null; phone: string | null; role: string };
};
type Props = {
  initialTab: string;
  auditLogs: AuditLog[];
  stats: Stats; applications: Application[]; teachers: Teacher[];
  users: User[]; subjects: Subject[]; curriculumEntries: CurriculumEntry[]; courses: Course[];
  liveSessions: LiveSession[];
  passwordResetRequests: PasswordResetRequest[];
};

const input = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10";
const primary = "inline-flex items-center justify-center rounded-xl bg-[#0FBAA6] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0d9488] disabled:opacity-50";
const secondary = "inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50";
const danger = "inline-flex items-center justify-center rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100";
const panel = "rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.035)]";
const tableHead = "bg-slate-50/90 text-[11px] font-extrabold uppercase tracking-wide text-slate-500";
const cell = "whitespace-nowrap px-5 py-4 text-sm";

function Status({ value, ar }: { value: string; ar: boolean }) {
  const config: Record<string, { label: string; style: string }> = {
    PENDING: { label: ar ? "قيد المراجعة" : "Pending", style: "bg-amber-50 text-amber-700 ring-amber-600/15" },
    REVIEWED: { label: ar ? "تمت المراجعة" : "Reviewed", style: "bg-emerald-50 text-emerald-700 ring-emerald-600/15" },
    APPROVED: { label: ar ? "تمت الموافقة" : "Approved", style: "bg-emerald-50 text-emerald-700 ring-emerald-600/15" },
    REJECTED: { label: ar ? "مرفوض" : "Rejected", style: "bg-red-50 text-red-700 ring-red-600/15" },
    SCHEDULED: { label: ar ? "مجدولة" : "Scheduled", style: "bg-blue-50 text-blue-700 ring-blue-600/15" },
    LIVE: { label: ar ? "مباشرة الآن" : "Live now", style: "bg-emerald-50 text-emerald-700 ring-emerald-600/15" },
    ENDED: { label: ar ? "انتهت" : "Ended", style: "bg-slate-100 text-slate-600 ring-slate-500/15" },
    CANCELLED: { label: ar ? "ملغاة" : "Cancelled", style: "bg-red-50 text-red-700 ring-red-600/15" },
  };
  const item = config[value] ?? { label: value, style: "bg-slate-100 text-slate-600" };
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${item.style}`}>{item.label}</span>;
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="px-6 py-14 text-center text-sm text-slate-400">{children}</div>;
}

export default function AdminContent(props: Props) {
  const { language } = useLanguage();
  const router = useRouter();
  const ar = language === "ar";
  const [tab, setTab] = useState(props.initialTab);
  const [query, setQuery] = useState("");
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editingCurriculum, setEditingCurriculum] = useState<CurriculumGroup | null>(null);
  const [curriculumSubjectId, setCurriculumSubjectId] = useState("");
  const [curriculumStage, setCurriculumStage] = useState("PREPARATORY");
  const [curriculumGrade, setCurriculumGrade] = useState("1");
  const [curriculumSystem, setCurriculumSystem] = useState("ALL");
  const [curriculumTracks, setCurriculumTracks] = useState<string[]>(["ALL"]);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingSession, setEditingSession] = useState<LiveSession | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const t = (a: string, e: string) => ar ? a : e;

  const isUnifiedGrade =
    curriculumStage === "PREPARATORY" ||
    (curriculumStage === "SECONDARY" && curriculumGrade === "1");

  const isLegacyAllEntry =
    editingCurriculum?.entry.stage === "SECONDARY" &&
    editingCurriculum.entry.grade === Number(curriculumGrade) &&
    editingCurriculum.entry.system === "ALL";

  const availableSystems = isUnifiedGrade
    ? ["ALL"]
    : isLegacyAllEntry
      ? ["ALL", "GENERAL", "BACCALAUREATE"]
      : ["GENERAL", "BACCALAUREATE"];

  const availableTracks =
    isUnifiedGrade || curriculumSystem === "ALL"
      ? curriculumTrackOptions.filter(track => track.value === "ALL")
      : curriculumTrackOptions.filter(track =>
          curriculumSystem === "GENERAL"
            ? ["SCIENCE", "MATH", "LITERATURE"].includes(track.value)
            : ["MEDICINE", "ENGINEERING", "BUSINESS", "ARTS"].includes(track.value)
        );

  const eligibleCurriculumEntries = props.curriculumEntries.filter(entry => {
    if (
      entry.stage !== curriculumStage ||
      entry.grade !== Number(curriculumGrade) ||
      entry.system !== curriculumSystem
    ) return false;

    if (curriculumTracks.includes("ALL")) return entry.track === "ALL";

    return entry.track === "ALL" || curriculumTracks.includes(entry.track);
  });

  const currentCurriculumEntryIds = new Set(
    editingCurriculum?.entries.map(entry => entry.id) ?? []
  );

  const subjectsForStage = props.subjects.filter(subject => {
    const subjectEntries = props.curriculumEntries.filter(
      entry => entry.subjectId === subject.id
    );

    return (
      subjectEntries.length === 0 ||
      subjectEntries.some(entry => entry.stage === curriculumStage)
    );
  });

  function resetCurriculumForm() {
    setEditingCurriculum(null);
    setCurriculumSubjectId("");
    setCurriculumStage("PREPARATORY");
    setCurriculumGrade("1");
    setCurriculumSystem("ALL");
    setCurriculumTracks(["ALL"]);
  }

  function startEditingCurriculum(group: CurriculumGroup) {
    setEditingCurriculum(group);
    setCurriculumSubjectId(group.entry.subjectId);
    setCurriculumStage(group.entry.stage);
    setCurriculumGrade(String(group.entry.grade));
    setCurriculumSystem(group.entry.system);
    setCurriculumTracks(group.tracks);
    setQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeCurriculumStage(stage: string) {
    setCurriculumStage(stage);
    setCurriculumGrade("1");
    setCurriculumSystem("ALL");
    setCurriculumTracks(["ALL"]);
    setCurriculumSubjectId("");
  }

  function changeCurriculumGrade(grade: string) {
    setCurriculumGrade(grade);

    const unified =
      curriculumStage === "PREPARATORY" ||
      (curriculumStage === "SECONDARY" && grade === "1");

    setCurriculumSystem(unified ? "ALL" : "GENERAL");
    setCurriculumTracks(unified ? ["ALL"] : ["SCIENCE"]);
    setCurriculumSubjectId("");
  }

  function changeCurriculumSystem(system: string) {
    setCurriculumSystem(system);
    setCurriculumTracks(
      system === "ALL" ? ["ALL"] :
      system === "GENERAL" ? ["SCIENCE"] : ["MEDICINE"]
    );
    setCurriculumSubjectId("");
  }

  function toggleCurriculumTrack(track: string, checked: boolean) {
    if (track === "ALL") {
      if (!checked && availableTracks.length === 1) return;
      setCurriculumTracks(checked ? ["ALL"] : []);
      return;
    }

    setCurriculumTracks(current => {
      const specific = current.filter(value => value !== "ALL");
      const next = checked
        ? [...specific, track]
        : specific.filter(value => value !== track);
      return next;
    });
  }

  function exportCsv(filename: string, rows: (string | number | null | undefined)[][]) {
    const csv = "\uFEFF" + rows.map(row =>
      row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    ).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportUsers() {
    exportCsv("eduhub-users.csv", [
      [t("الاسم", "Name"), t("البريد", "Email"), t("الهاتف", "Phone"), t("نوع الحساب", "Role"), t("الحالة", "Status"), t("تاريخ التسجيل", "Created at")],
      ...props.users.map(u => [u.name, u.email, u.phone, u.role, u.isActive ? "ACTIVE" : "INACTIVE", u.createdAt])
    ]);
  }

  function exportTeachers() {
    exportCsv("eduhub-teachers.csv", [
      [t("الاسم", "Name"), t("البريد", "Email"), t("الهاتف", "Phone"), t("الحالة", "Application status"), t("الكورسات", "Courses")],
      ...props.teachers.map(x => [x.user.name, x.user.email, x.user.phone, x.applicationStatus, x._count.courses])
    ]);
  }

  function exportCourses() {
    exportCsv("eduhub-courses.csv", [
      [t("الكورس", "Course"), t("المدرس", "Teacher"), t("المادة", "Subject"), t("السعر", "Price"), t("المرحلة", "Stage"), t("الصف", "Grade"), t("منشور", "Published"), t("الاشتراكات", "Enrollments")],
      ...props.courses.map(c => [c.title, c.teacher.user.name, ar ? c.subject.nameAr : c.subject.nameEn, c.price, c.stage, c.grade, c.isPublished ? "YES" : "NO", c._count.enrollments])
    ]);
  }

  const tabs = [
    { key: "overview", label: t("نظرة عامة", "Overview"), icon: "⌂" },
    { key: "teachers", label: t("المدرسون", "Teachers"), icon: "♙" },
    { key: "users", label: t("الطلاب", "Students"), icon: "♧" },
    { key: "subjects", label: t("المواد الدراسية", "Subjects"), icon: "▤" },
    { key: "curriculum", label: t("إدارة المنهج", "Curriculum"), icon: "▦" },
    { key: "courses", label: t("الكورسات", "Courses"), icon: "▣" },
    { key: "sessions", label: t("المحاضرات المباشرة", "Live sessions"), icon: "◉" },
    { key: "password-resets", label: t("طلبات استعادة كلمة المرور", "Password reset requests"), icon: "↻" },
    { key: "reports", label: t("التقارير والتصدير", "Reports & export"), icon: "▥" },
    { key: "activity", label: t("سجل النشاط", "Activity log"), icon: "◷" },
  ];
  const activeTab = tabs.find(x => x.key === tab) ?? tabs[0];

  const filteredUsers = useMemo(() => props.users.filter(u =>
    `${u.name} ${u.email ?? ""} ${u.phone ?? ""} ${u.role}`.toLowerCase().includes(query.toLowerCase())
  ), [props.users, query]);
  const filteredTeachers = useMemo(() => props.teachers.filter(x =>
    `${x.user.name} ${x.user.email ?? ""} ${x.user.phone ?? ""} ${x.applicationStatus}`.toLowerCase().includes(query.toLowerCase())
  ), [props.teachers, query]);
  const curriculumGroups = useMemo<CurriculumGroup[]>(() => {
    const groups = new Map<string, CurriculumEntry[]>();

    for (const entry of props.curriculumEntries) {
      const key = JSON.stringify([
        entry.subjectId,
        entry.stage,
        entry.grade,
        entry.system,
        entry.category,
        entry.position,
        entry.nameAr,
        entry.nameEn,
      ]);
      const group = groups.get(key) ?? [];
      group.push(entry);
      groups.set(key, group);
    }

    const trackOrder = curriculumTrackOptions.map(option => option.value);

    return Array.from(groups.values()).map(entries => ({
      entry: entries[0],
      entries,
      tracks: entries
        .map(item => item.track)
        .sort((a, b) => trackOrder.indexOf(a) - trackOrder.indexOf(b)),
    }));
  }, [props.curriculumEntries]);

  const filteredCurriculum = useMemo(() => curriculumGroups.filter(group => {
    const entry = group.entry;
    const tracks = group.tracks.join(" ");
    return `${entry.subject.nameAr} ${entry.subject.nameEn} ${entry.stage} ${entry.grade} ${entry.system} ${tracks} ${entry.category}`
      .toLowerCase()
      .includes(query.toLowerCase());
  }), [curriculumGroups, query]);
  const filteredCourses = useMemo(() => props.courses.filter(x =>
    `${x.title} ${x.teacher.user.name} ${x.subject.nameAr} ${x.subject.nameEn}`.toLowerCase().includes(query.toLowerCase())
  ), [props.courses, query]);
  const filteredSessions = useMemo(() => props.liveSessions.filter(x =>
    `${x.title} ${x.course.title} ${x.status}`.toLowerCase().includes(query.toLowerCase())
  ), [props.liveSessions, query]);

  const stats = [
    { label: t("إجمالي المستخدمين", "Total users"), value: props.stats.users, icon: "♧", tone: "bg-blue-50 text-blue-700", note: t("كل حسابات المنصة", "All platform accounts") },
    { label: t("الطلاب", "Students"), value: props.stats.students, icon: "♙", tone: "bg-violet-50 text-violet-700", note: t("حسابات الطلاب", "Student accounts") },
    { label: t("المدرسون", "Teachers"), value: props.stats.teachers, icon: "▣", tone: "bg-teal-50 text-teal-700", note: t("كل ملفات المدرسين", "All teacher profiles") },
    { label: t("طلبات معلقة", "Pending requests"), value: props.stats.pending, icon: "◷", tone: "bg-amber-50 text-amber-700", note: t("تحتاج إلى مراجعة", "Awaiting review") },
    { label: t("الكورسات", "Courses"), value: props.stats.courses, icon: "▤", tone: "bg-indigo-50 text-indigo-700", note: `${props.stats.publishedCourses} ${t("منشور", "published")}` },
    { label: t("التسجيلات", "Enrollments"), value: props.stats.enrollments, icon: "✓", tone: "bg-emerald-50 text-emerald-700", note: t("إجمالي التسجيلات", "Total enrollments") },
  ];

  const maxTeacherStatus = Math.max(props.stats.pending, props.stats.approved, props.stats.rejected, 1);
  const maxContent = Math.max(props.stats.subjects, props.stats.courses, props.stats.sessions, 1);

  const recentItems = [
    ...props.users.slice(0, 4).map(x => ({ id: `u-${x.id}`, title: x.name, detail: t("مستخدم جديد", "New user"), date: x.createdAt, icon: "♙", tab: "users" })),
    ...props.courses.slice(0, 4).map(x => ({ id: `c-${x.id}`, title: x.title, detail: t("كورس مضاف", "Course added"), date: x.createdAt, icon: "▤", tab: "courses" })),
    ...props.liveSessions.slice(0, 4).map(x => ({ id: `s-${x.id}`, title: x.title, detail: t("محاضرة", "Live session"), date: x.startsAt, icon: "◉", tab: "sessions" })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);

  function changeTab(key: string) {
    setTab(key);
    router.replace(`/admin?tab=${key}`, { scroll: false });
    setQuery("");
    setEditingSubject(null);
    setEditingCurriculum(null);
    setEditingCourse(null);
    setEditingSession(null);
  }

  return (
    <main data-role-theme="admin" dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-background text-foreground">
      <div className="min-h-screen lg:flex">
        <aside className="relative z-10 flex w-full shrink-0 flex-col bg-[#101C32] text-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:w-[264px]">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0FBAA6] text-xl font-black shadow-lg shadow-teal-950/30">E</div>
              <div>
                <div className="text-xl font-black tracking-tight">EduHub</div>
                <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">CONTROL CENTER</div>
              </div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-teal-300">ADMIN</span>
          </div>

          <div className="px-5 pb-3 pt-7">
            <p className="px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-500">{t("القائمة الرئيسية", "MAIN MENU")}</p>
            <nav className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
              {tabs.map(item => (
                <button key={item.key} onClick={() => changeTab(item.key)}
                  className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-start text-sm font-semibold transition-all ${tab === item.key ? "bg-[#0FBAA6] text-white shadow-lg shadow-teal-950/30" : "text-slate-400 hover:bg-white/[0.07] hover:text-white"}`}>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg ${tab === item.key ? "bg-white/15" : "bg-white/[0.06] group-hover:bg-white/10"}`}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                  {item.key === "teachers" && props.stats.pending > 0 && <span className="ms-auto rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-900">{props.stats.pending}</span>}
                  {item.key === "courses" && props.stats.pendingCourses > 0 && <span className="ms-auto rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-900">{props.stats.pendingCourses > 99 ? "99+" : props.stats.pendingCourses}</span>}
                  {item.key === "password-resets" && props.passwordResetRequests.filter(request => request.status === "PENDING").length > 0 && <span className="ms-auto rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-900">{props.passwordResetRequests.filter(request => request.status === "PENDING").length > 99 ? "99+" : props.passwordResetRequests.filter(request => request.status === "PENDING").length}</span>}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-auto px-5 pb-6 pt-5 lg:pt-8">
            <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-300"><span className="h-2 w-2 rounded-full bg-teal-400" />{t("النظام يعمل", "System operational")}</div>
              <p className="mt-2 text-xs leading-5 text-slate-400">{t("إدارة منصة EduHub التعليمية من مكان واحد.", "Manage your EduHub platform from one place.")}</p>
            </div>
            <form action={logoutAction}>
              <button className="flex w-full items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 transition hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-200">
                <span>↪</span>{t("تسجيل الخروج", "Sign out")}
              </button>
            </form>
            <p className="mt-5 text-center text-[10px] text-slate-600">EduHub Admin · v1.0</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 px-4 py-4 backdrop-blur-xl sm:px-7 lg:px-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold text-slate-400">EduHub <span className="px-1">/</span> Admin <span className="px-1">/</span> <span className="text-teal-700">{activeTab.label}</span></div>
                <h1 className="mt-1 text-xl font-black tracking-tight sm:text-2xl">{activeTab.label}</h1>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#172554] transition hover:border-teal-300 hover:bg-teal-50"
                >
                  <span aria-hidden="true">⌂</span>
                  {t("الرئيسية", "Home")}
                </Link>
                <div className="hidden items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500 sm:flex">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />{t("لوحة الإدارة", "Admin workspace")}
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#172554] text-sm font-black text-white ring-4 ring-slate-100">A</div>
              </div>
            </div>
            {tab !== "overview" && (
              <div className="relative mt-4 max-w-xl">
                <span className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-400" style={ar ? { right: 14 } : { left: 14 }}>⌕</span>
                <input className={`${input} !bg-slate-50 ${ar ? "!pr-10" : "!pl-10"}`} placeholder={t("ابحث في هذا القسم...", "Search this section...")} value={query} onChange={e => setQuery(e.target.value)} />
              </div>
            )}
          </header>

          <section className="px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
            {tab === "overview" && <>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{t("مرحبًا بك في لوحة تحكم EduHub", "Welcome to your EduHub control center")}</p>
                  <h2 className="mt-1 text-2xl font-black tracking-tight">{t("نظرة عامة على المنصة", "Platform overview")}</h2>
                </div>
                <span className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500">{t("بيانات مباشرة من قاعدة البيانات", "Live database figures")}</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((item, index) => (
                  <button type="button" key={item.label} onClick={() => changeTab(["users", "users", "teachers", "teachers", "courses", "courses"][index])} className={`${panel} dashboard-enter dashboard-delay-${Math.min(index + 1, 6)} group relative overflow-hidden p-5 text-start transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-500">{item.label}</p>
                        <p className="mt-3 text-3xl font-black tracking-tight tabular-nums">{item.value.toLocaleString(ar ? "ar-EG" : "en-US")}</p>
                        <p className="mt-2 text-[11px] font-medium text-slate-400">{item.note}</p>
                      </div>
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-black ${item.tone}`}>{item.icon}</div>
                    </div>
                    <div className={`absolute bottom-0 h-[3px] w-0 bg-[#0FBAA6] transition-all duration-300 group-hover:w-full ${index % 2 ? "right-0" : "left-0"}`} />
                  </button>
                ))}
              </div>

              <div className="dashboard-enter dashboard-delay-2 mt-6 grid gap-5 xl:grid-cols-2">
                <div className={`${panel} p-5 sm:p-6`}>
                  <div className="mb-6 flex items-center justify-between gap-3">
                    <div><h3 className="font-black">{t("حالة طلبات المدرسين", "Teacher application status")}</h3><p className="mt-1 text-xs text-slate-400">{t("توزيع المدرسين حسب حالة الطلب", "Teachers by application status")}</p></div>
                    <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-500">{props.stats.teachers}</span>
                  </div>
                  {[
                    { label: t("تمت الموافقة", "Approved"), value: props.stats.approved, color: "bg-emerald-500" },
                    { label: t("قيد المراجعة", "Pending"), value: props.stats.pending, color: "bg-amber-400" },
                    { label: t("مرفوض", "Rejected"), value: props.stats.rejected, color: "bg-red-400" },
                  ].map(x => (
                    <div key={x.label} className="mb-5 last:mb-0">
                      <div className="mb-2 flex items-center justify-between text-xs font-bold"><span className="text-slate-600">{x.label}</span><span className="tabular-nums text-slate-800">{x.value}</span></div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${x.color} transition-all`} style={{ width: `${(x.value / maxTeacherStatus) * 100}%` }} /></div>
                    </div>
                  ))}
                  <button onClick={() => changeTab("teachers")} className="mt-6 text-xs font-extrabold text-teal-700 hover:text-teal-900">{t("عرض وإدارة المدرسين ←", "Manage teachers →")}</button>
                </div>

                <div className={`${panel} p-5 sm:p-6`}>
                  <div className="mb-6"><h3 className="font-black">{t("المحتوى التعليمي", "Learning content")}</h3><p className="mt-1 text-xs text-slate-400">{t("نظرة على المحتوى الموجود بالمنصة", "Current platform content")}</p></div>
                  {[
                    { label: t("المواد الدراسية", "Subjects"), value: props.stats.subjects, color: "bg-blue-500" },
                    { label: t("الكورسات", "Courses"), value: props.stats.courses, color: "bg-violet-500" },
                    { label: t("المحاضرات المباشرة", "Live sessions"), value: props.stats.sessions, color: "bg-teal-500" },
                  ].map(x => (
                    <div key={x.label} className="mb-5 last:mb-0">
                      <div className="mb-2 flex items-center justify-between text-xs font-bold"><span className="text-slate-600">{x.label}</span><span className="tabular-nums text-slate-800">{x.value}</span></div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${x.color}`} style={{ width: `${(x.value / maxContent) * 100}%` }} /></div>
                    </div>
                  ))}
                  <button onClick={() => changeTab("courses")} className="mt-6 text-xs font-extrabold text-teal-700 hover:text-teal-900">{t("إدارة المحتوى ←", "Manage content →")}</button>
                </div>
              </div>

              <div className={`${panel} dashboard-enter dashboard-delay-3 mt-5 overflow-hidden`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
                  <div><h3 className="font-black">{t("أحدث الإضافات", "Recent additions")}</h3><p className="mt-1 text-xs text-slate-400">{t("أحدث المستخدمين والكورسات والمحاضرات المباشرة", "Latest users, courses and live sessions")}</p></div>
                  <span className="rounded-lg bg-teal-50 px-3 py-1.5 text-[11px] font-bold text-teal-700">{t("آخر العناصر", "Latest items")}</span>
                </div>
                {recentItems.length === 0 ? <Empty>{t("لا توجد بيانات حتى الآن", "No records yet")}</Empty> : recentItems.map(x => (
                  <button type="button" key={x.id} onClick={() => changeTab(x.tab)} className="flex w-full items-center gap-3 border-b border-slate-50 px-5 py-3.5 text-start transition hover:bg-slate-50 last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-secondary sm:px-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-bold text-slate-600">{x.icon}</div>
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{x.title}</p><p className="mt-0.5 text-xs text-slate-400">{x.detail}</p></div>
                    <time className="shrink-0 text-[11px] text-slate-400">{new Date(x.date).toLocaleDateString(ar ? "ar-EG" : "en-US")}</time>
                  </button>
                ))}
              </div>
            </>}

            {tab === "teachers" && <>
              <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  [t("الإجمالي", "Total"), props.stats.teachers],
                  [t("قيد المراجعة", "Pending"), props.stats.pending],
                  [t("تمت الموافقة", "Approved"), props.stats.approved],
                ].map(([label, value]) => <div key={String(label)} className={`${panel} p-4`}><p className="text-xs font-bold text-slate-500">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div>)}
              </div>
              <div className={`${panel} overflow-hidden`}>
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><h3 className="font-black">{t("إدارة حسابات المدرسين", "Teacher management")}</h3><span className="text-xs text-slate-400">{filteredTeachers.length} {t("نتيجة", "results")}</span></div>
                <div className="overflow-x-auto"><table className="w-full min-w-[780px] text-start">
                  <thead className={tableHead}><tr><th className={cell}>{t("المدرس", "Teacher")}</th><th className={cell}>{t("بيانات التواصل", "Contact")}</th><th className={cell}>{t("الكورسات", "Courses")}</th><th className={cell}>{t("الحالة", "Status")}</th><th className={cell}>{t("تغيير الحالة", "Update status")}</th></tr></thead>
                  <tbody>{filteredTeachers.map(x => <tr key={x.id} className="border-t border-slate-100 transition hover:bg-slate-50/70">
                    <td className={cell}><p className="font-bold">{x.user.name}</p><p className="mt-1 text-xs text-slate-400">{x.qualification ?? t("لم تتم إضافة مؤهل", "No qualification added")}</p></td>
                    <td className={`${cell} text-slate-500`}>{x.user.email ?? x.user.phone ?? "—"}</td>
                    <td className={cell}><span className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold">{x._count.courses}</span></td>
                    <td className={cell}><Status value={x.applicationStatus} ar={ar}/></td>
                    <td className={cell}><form action={updateTeacherApplicationAction} className="flex items-center gap-2"><input type="hidden" name="profileId" value={x.id}/><select name="status" defaultValue={x.applicationStatus} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"><option value="PENDING">{t("قيد المراجعة", "Pending")}</option><option value="APPROVED">{t("موافقة", "Approve")}</option><option value="REJECTED">{t("رفض", "Reject")}</option></select><button className={primary}>{t("حفظ", "Save")}</button></form></td>
                  </tr>)}</tbody>
                </table></div>
                {filteredTeachers.length === 0 && <Empty>{t("لا توجد نتائج مطابقة للبحث", "No matching teachers")}</Empty>}
              </div>
            </>}

            {tab === "users" && <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-black">{t("جميع المستخدمين", "All users")}</h2><p className="mt-1 text-xs text-slate-400">{t("عرض أحدث 300 حساب مسجل", "Showing the latest 300 accounts")}</p></div><span className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-500 ring-1 ring-slate-200">{filteredUsers.length} {t("مستخدم", "users")}</span></div>
              <div className={`${panel} overflow-hidden`}>
                <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-start">
                  <thead className={tableHead}><tr><th className={cell}>{t("المستخدم", "User")}</th><th className={cell}>{t("التواصل", "Contact")}</th><th className={cell}>{t("نوع الحساب", "Account type")}</th><th className={cell}>{t("تفاصيل", "Details")}</th><th className={cell}>{t("تاريخ التسجيل", "Joined")}</th><th className={cell}>{t("إجراءات", "Actions")}</th></tr></thead>
                  <tbody>{filteredUsers.map(u => <tr key={u.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className={cell}><p className="font-bold">{u.name}</p><p className="mt-1 max-w-40 truncate text-[10px] text-slate-400">{u.id}</p></td>
                    <td className={`${cell} text-slate-500`}>{u.email ?? u.phone ?? "—"}</td>
                    <td className={cell}><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold">{u.role === "STUDENT" ? t("طالب", "Student") : u.role === "TEACHER" ? t("مدرس", "Teacher") : t("مدير", "Admin")}</span><div className={`mt-2 text-[10px] font-bold ${u.isActive ? "text-emerald-600" : "text-red-500"}`}>{u.isActive ? t("نشط", "Active") : t("معطّل", "Disabled")}</div></td>
                    <td className={cell}>{u.studentProfile ? `${u.studentProfile.stage === "PREPARATORY" ? t("إعدادي", "Preparatory") : t("ثانوي", "Secondary")} · ${u.studentProfile.grade}` : u.teacherProfile ? <Status value={u.teacherProfile.applicationStatus} ar={ar}/> : "—"}</td>
                    <td className={`${cell} text-slate-500`}>{new Date(u.createdAt).toLocaleDateString(ar ? "ar-EG" : "en-US")}</td>
                    <td className={cell}>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={secondary} onClick={() => setSelectedUserId(selectedUserId === u.id ? null : u.id)}>{t("التفاصيل", "Details")}</button>
                        {u.role !== "ADMIN" && <form action={updateUserActiveStatusAction} onSubmit={e => {
                          if (!window.confirm(u.isActive ? t(`تعطيل حساب ${u.name}؟ سيتم إنهاء جلساته الحالية.`, `Deactivate ${u.name}'s account and end active sessions?`) : t(`إعادة تفعيل حساب ${u.name}؟`, `Reactivate ${u.name}'s account?`))) e.preventDefault();
                        }}>
                          <input type="hidden" name="id" value={u.id}/>
                          <input type="hidden" name="isActive" value={String(!u.isActive)}/>
                          <button className={u.isActive ? danger : primary}>{u.isActive ? t("تعطيل", "Deactivate") : t("تفعيل", "Activate")}</button>
                        </form>}
                        {u.role === "STUDENT" && <form action={deleteStudentAction} onSubmit={e => {
                          if (!window.confirm(t(`حذف حساب الطالب ${u.name} نهائيًا؟`, `Permanently delete ${u.name}'s account?`))) e.preventDefault();
                        }}>
                          <input type="hidden" name="id" value={u.id}/>
                          <button type="submit" className={danger}>{t("حذف نهائي", "Delete")}</button>
                        </form>}
                      </div>
                    </td>
                  </tr>)}</tbody>
                </table></div>
                {filteredUsers.length === 0 && <Empty>{t("لا توجد نتائج مطابقة", "No matching users")}</Empty>}
              </div>
              <p className="mt-3 text-xs text-slate-400">{t("يمكن حذف حسابات الطلاب نهائيًا. لا يظهر إجراء الحذف لحسابات المدرسين أو الأدمن.", "Student accounts can be permanently deleted. Delete actions are unavailable for teacher and admin accounts.")}</p>
            </>}


            {tab === "users" && selectedUserId && (() => {
              const u = props.users.find(item => item.id === selectedUserId);
              if (!u) return null;
              return <div className={`${panel} mb-6 p-5 sm:p-6`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-teal-700">{t("ملف المستخدم", "User profile")}</p>
                    <h3 className="mt-1 text-xl font-black">{u.name}</h3>
                    <p className="mt-1 text-xs text-slate-400">{u.email ?? u.phone ?? "—"}</p>
                  </div>
                  <button type="button" className={secondary} onClick={() => setSelectedUserId(null)}>{t("إغلاق", "Close")}</button>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{t("نوع الحساب", "Account type")}</p><p className="mt-1 font-black">{u.role}</p></div>
                  <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{t("حالة الحساب", "Account status")}</p><p className="mt-1 font-black">{u.isActive ? t("نشط", "Active") : t("معطّل", "Disabled")}</p></div>
                  <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{t("تاريخ التسجيل", "Registration date")}</p><p className="mt-1 font-black">{new Date(u.createdAt).toLocaleDateString(ar ? "ar-EG" : "en-US")}</p></div>
                </div>
                {u.studentProfile && <p className="mt-4 text-sm font-semibold text-slate-600">{t("المرحلة الدراسية", "Education")}: {u.studentProfile.stage} · {u.studentProfile.grade}</p>}
                {u.teacherProfile && <p className="mt-4 text-sm font-semibold text-slate-600">{t("حالة طلب المدرس", "Teacher application")}: {u.teacherProfile.applicationStatus}</p>}
                {u.role === "STUDENT" && <div className="mt-5">
                  <h4 className="font-black">{t("الكورسات المسجل بها", "Enrolled courses")} ({u.enrollments.length})</h4>
                  {u.enrollments.length ? <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-100">
                    {u.enrollments.map((enrollment, index) => <div key={`${enrollment.course.id}-${index}`} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                      <div><p className="font-bold">{enrollment.course.title}</p><p className="mt-1 text-xs text-slate-400">{ar ? enrollment.course.subject.nameAr : enrollment.course.subject.nameEn} · {enrollment.course.teacher.user.name}</p></div>
                      <span className="text-xs text-slate-400">{new Date(enrollment.enrolledAt).toLocaleDateString(ar ? "ar-EG" : "en-US")}</span>
                    </div>)}
                  </div> : <p className="mt-3 text-sm text-slate-400">{t("لا توجد اشتراكات مسجلة", "No enrollments found")}</p>}
                </div>}
              </div>;
            })()}

            {tab === "reports" && <>
              <div className="mb-6">
                <h2 className="text-xl font-black">{t("تقارير المنصة", "Platform reports")}</h2>
                <p className="mt-1 text-sm text-slate-400">{t("تصدير البيانات المتاحة من قاعدة البيانات بصيغة CSV المتوافقة مع Excel.", "Export available database records as Excel-compatible CSV files.")}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  { title: t("تقرير المستخدمين", "Users report"), count: props.users.length, description: t("بيانات الحسابات وحالات التفعيل", "Accounts and activation status"), action: exportUsers },
                  { title: t("تقرير المدرسين", "Teachers report"), count: props.teachers.length, description: t("طلبات المدرسين والكورسات", "Applications and courses"), action: exportTeachers },
                  { title: t("تقرير الكورسات", "Courses report"), count: props.courses.length, description: t("الأسعار والنشر والاشتراكات", "Prices, publication and enrollments"), action: exportCourses },
                ].map(item => <article key={item.title} className={`${panel} p-5`}>
                  <p className="text-xs font-bold text-slate-500">{item.title}</p>
                  <p className="mt-3 text-3xl font-black">{item.count.toLocaleString(ar ? "ar-EG" : "en-US")}</p>
                  <p className="mt-2 text-xs text-slate-400">{item.description}</p>
                  <button type="button" onClick={item.action} className={`${primary} mt-5 w-full`}>{t("تصدير CSV", "Export CSV")} ↓</button>
                </article>)}
              </div>
              <p className="mt-4 text-xs text-slate-400">{t("ملاحظة: تقرير المستخدمين يعرض أحدث 300 حساب محمّل في لوحة الإدارة.", "Note: The users report contains the latest 300 accounts loaded in the admin dashboard.")}</p>
            </>}

            {tab === "password-resets" && <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">{t("طلبات استعادة كلمة المرور", "Password reset requests")}</h2>
                  <p className="mt-1 text-xs text-slate-400">{t("بيانات الطالب ووقت الطلب لمتابعة الحالات من لوحة الإدارة.", "Student contact details and request time for admin follow-up.")}</p>
                </div>
                <span className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-500 ring-1 ring-slate-200">{props.passwordResetRequests.filter(request => request.status === "PENDING").length} {t("طلب مفتوح", "open requests")}</span>
              </div>
              <div className={`${panel} overflow-hidden`}>
                {props.passwordResetRequests.length === 0 ? (
                  <Empty>{t("لا توجد طلبات استعادة كلمة مرور حتى الآن.", "There are no password reset requests yet.")}</Empty>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-start">
                      <thead className={tableHead}><tr>
                        <th className={cell}>{t("الطالب", "User")}</th>
                        <th className={cell}>{t("البريد الإلكتروني", "Email")}</th>
                        <th className={cell}>{t("رقم الهاتف", "Phone")}</th>
                        <th className={cell}>{t("نوع الحساب", "Role")}</th>
                        <th className={cell}>{t("وقت الطلب", "Requested at")}</th>
                        <th className={cell}>{t("الحالة", "Status")}</th>
                        <th className={cell}>{t("إجراء", "Action")}</th>
                      </tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {props.passwordResetRequests.map(request => (
                          <tr key={request.id} className="hover:bg-slate-50/70">
                            <td className={cell}><span className="font-bold text-slate-800">{request.user.name}</span></td>
                            <td className={cell} dir="ltr">{request.user.email ?? "—"}</td>
                            <td className={cell} dir="ltr">{request.user.phone ?? "—"}</td>
                            <td className={cell}>{request.user.role === "TEACHER" ? t("مدرس", "Teacher") : t("طالب", "Student")}</td>
                            <td className={cell}>{new Date(request.createdAt).toLocaleString(ar ? "ar-EG" : "en-US")}</td>
                            <td className={cell}><Status value={request.status} ar={ar} /></td>
                            <td className={cell}>
                              {request.status === "PENDING" ? (
                                <form action={markPasswordResetRequestReviewedAction}>
                                  <input type="hidden" name="requestId" value={request.id} />
                                  <button className={primary}>{t("تمت المراجعة", "Mark reviewed")}</button>
                                </form>
                              ) : <span className="text-xs font-semibold text-slate-400">{t("تمت المراجعة", "Reviewed")}</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>}

            {tab === "activity" && <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="text-xl font-black">{t("سجل نشاط الأدمن", "Admin activity log")}</h2><p className="mt-1 text-xs text-slate-400">{t("آخر العمليات المسجلة على المنصة", "Latest recorded platform operations")}</p></div>
                <span className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-500 ring-1 ring-slate-200">{props.auditLogs.length} {t("عملية", "events")}</span>
              </div>
              <div className={`${panel} overflow-hidden`}>
                <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-start">
                  <thead className={tableHead}><tr><th className={cell}>{t("الأدمن", "Admin")}</th><th className={cell}>{t("العملية", "Action")}</th><th className={cell}>{t("النوع", "Entity")}</th><th className={cell}>{t("التفاصيل", "Details")}</th><th className={cell}>{t("التاريخ", "Date")}</th></tr></thead>
                  <tbody>{props.auditLogs.map(log => <tr key={log.id} className="border-t border-slate-100">
                    <td className={cell}><p className="font-bold">{log.actorName}</p><p className="text-xs text-slate-400">{log.actorEmail ?? log.actorId}</p></td>
                    <td className={cell}><span className="rounded-lg bg-teal-50 px-2 py-1 text-xs font-bold text-teal-700">{log.action}</span></td>
                    <td className={cell}>{log.entityType}</td>
                    <td className={`${cell} whitespace-normal text-slate-500`}>{log.description}</td>
                    <td className={`${cell} text-slate-500`}>{new Date(log.createdAt).toLocaleString(ar ? "ar-EG" : "en-US")}</td>
                  </tr>)}</tbody>
                </table></div>
                {props.auditLogs.length === 0 && <Empty>{t("لا توجد عمليات مسجلة حتى الآن", "No activity recorded yet")}</Empty>}
              </div>
            </>}

            {tab === "subjects" && <>
              <form action={saveSubjectAction} key={editingSubject?.id ?? "new-subject"} className={`${panel} mb-6 p-5 sm:p-6`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-black">{editingSubject ? t("تعديل المادة الدراسية", "Edit subject") : t("إضافة مادة جديدة", "Add a new subject")}</h3><p className="mt-1 text-xs text-slate-400">{t("أدخل بيانات المادة باللغتين", "Enter subject details in both languages")}</p></div><span className="rounded-xl bg-teal-50 px-3 py-2 text-xl">📚</span></div>
                <input type="hidden" name="id" value={editingSubject?.id ?? ""}/>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="nameAr" required placeholder={t("اسم المادة بالعربي", "Arabic subject name")} defaultValue={editingSubject?.nameAr ?? ""} className={input}/>
                  <input name="nameEn" required placeholder={t("اسم المادة بالإنجليزي", "English subject name")} defaultValue={editingSubject?.nameEn ?? ""} className={input}/>
                  <input name="slug" required placeholder="slug" defaultValue={editingSubject?.slug ?? ""} className={input}/>
                  <input name="icon" placeholder="📚" defaultValue={editingSubject?.icon ?? "📚"} className={input}/>
                  <textarea name="descriptionAr" placeholder={t("الوصف بالعربي", "Arabic description")} defaultValue={editingSubject?.descriptionAr ?? ""} className={`${input} min-h-24`}/>
                  <textarea name="descriptionEn" placeholder={t("الوصف بالإنجليزي", "English description")} defaultValue={editingSubject?.descriptionEn ?? ""} className={`${input} min-h-24`}/>
                </div>
                <div className="mt-4 flex flex-wrap gap-2"><button className={primary}>{t("حفظ المادة", "Save subject")}</button>{editingSubject && <button type="button" onClick={() => setEditingSubject(null)} className={secondary}>{t("إلغاء", "Cancel")}</button>}</div>
              </form>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {props.subjects.map(s => <article key={s.id} className={`${panel} p-5 transition hover:-translate-y-0.5 hover:shadow-md`}>
                  <div className="flex items-start justify-between gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-2xl">{s.icon}</span><span className="rounded-lg bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-400">{s.slug}</span></div>
                  <h3 className="mt-4 font-black">{ar ? s.nameAr : s.nameEn}</h3><p className="mt-1 line-clamp-2 min-h-9 text-xs leading-5 text-slate-400">{ar ? s.descriptionAr : s.descriptionEn}</p>
                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4 text-[11px] font-bold text-slate-500"><span>{s._count.courses} {t("كورس", "courses")}</span><span>·</span><span>{s._count.teachers} {t("مدرس", "teachers")}</span><span>·</span><span>{s._count.curriculum} {t("وحدة", "units")}</span></div>
                  <div className="mt-4 flex gap-2"><button onClick={() => { setEditingSubject(s); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={`${secondary} flex-1`}>{t("تعديل", "Edit")}</button><form action={deleteSubjectAction} onSubmit={e => { if (!window.confirm(t("حذف المادة؟ المواد المرتبطة بكورسات أو مدرسين لا يمكن حذفها.", "Delete subject? Subjects linked to courses or teachers cannot be deleted."))) e.preventDefault(); }}><input type="hidden" name="id" value={s.id}/><button className={danger}>{t("حذف", "Delete")}</button></form></div>
                </article>)}
              </div>
              {props.subjects.length === 0 && <div className={panel}><Empty>{t("لم تتم إضافة مواد بعد", "No subjects added yet")}</Empty></div>}
            </>}

            {tab === "curriculum" && <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">{t("إدارة المنهج الدراسي", "Curriculum management")}</h2>
                  <p className="mt-1 text-xs text-slate-400">{t("تحكم في المواد حسب المرحلة والصف والنظام والمسار الدراسي.", "Manage subjects by stage, grade, education system and track.")}</p>
                </div>
                <span className="rounded-xl bg-teal-50 px-4 py-2 text-xs font-bold text-teal-700">{curriculumGroups.length} {t("مادة", "subjects")}</span>
              </div>

              <form
                action={saveCurriculumEntryAction.bind(null, editingCurriculum?.entry.id ?? null)}
                key={editingCurriculum?.entry.id ?? "new-curriculum-entry"}
                onSubmit={() => setQuery("")}
                className={`${panel} mb-6 p-5 sm:p-6`}
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-black">{editingCurriculum ? t("تعديل عنصر المنهج", "Edit curriculum entry") : t("إضافة مادة للمنهج", "Add subject to curriculum")}</h3>
                    <p className="mt-1 text-xs text-slate-400">{t("حدد المرحلة والصف والنظام والمسار، ويمكنك تخصيص اسم المادة.", "Choose the stage, grade, system and track, then optionally customize the subject name.")}</p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-xl">📚</span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-600">
                      {t("المرحلة الدراسية", "Education stage")}
                    </label>
                    <select
                      name="stage"
                      required
                      value={curriculumStage}
                      onChange={event => changeCurriculumStage(event.target.value)}
                      className={input}
                    >
                      <option value="PREPARATORY">{t("المرحلة الإعدادية", "Preparatory")}</option>
                      <option value="SECONDARY">{t("المرحلة الثانوية", "Secondary")}</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-600">
                      {t("الصف الدراسي", "Grade")}
                    </label>
                    <select
                      name="grade"
                      required
                      value={curriculumGrade}
                      onChange={event => changeCurriculumGrade(event.target.value)}
                      className={input}
                    >
                      <option value="1">{t("الصف الأول", "Grade 1")}</option>
                      <option value="2">{t("الصف الثاني", "Grade 2")}</option>
                      <option value="3">{t("الصف الثالث", "Grade 3")}</option>
                    </select>
                  </div>

                  {curriculumStage === "PREPARATORY" ? (
                    <>
                      <input type="hidden" name="system" value="ALL" />
                      <input type="hidden" name="tracks" value="ALL" />
                    </>
                  ) : (
                    <>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-600">
                      {t("النظام التعليمي", "Education system")}
                    </label>
                    <select
                      name="system"
                      required
                      value={curriculumSystem}
                      onChange={event => changeCurriculumSystem(event.target.value)}
                      className={input}
                    >
                      {availableSystems.includes("ALL") && <option value="ALL">{t("كل الأنظمة", "All systems")}</option>}
                      {availableSystems.includes("GENERAL") && <option value="GENERAL">{t("الثانوية العامة", "General secondary")}</option>}
                      {availableSystems.includes("BACCALAUREATE") && <option value="BACCALAUREATE">{t("البكالوريا", "Baccalaureate")}</option>}
                    </select>
                  </div>

                  <fieldset className="rounded-xl border border-slate-200 p-4 sm:col-span-2 lg:col-span-3">
                    <legend className="px-2 text-sm font-bold text-slate-700">
                      {t("المسار الدراسي", "Study track")}
                    </legend>
                    <p className="mb-3 text-xs text-slate-400">
                      {isUnifiedGrade
                        ? t("هذا الصف موحد ويشمل كل المسارات.", "This grade has a unified curriculum for all tracks.")
                        : curriculumSystem === "GENERAL"
                          ? t("مسارات الثانوية العامة: علمي علوم، علمي رياضة، أدبي.", "General secondary tracks: Science, Mathematics and Literature.")
                          : curriculumSystem === "BACCALAUREATE"
                            ? t("مسارات البكالوريا: الطب، الهندسة، الأعمال، الآداب.", "Baccalaureate tracks: Medicine, Engineering, Business and Arts.")
                            : t("هذا سجل قديم محفوظ على كل المسارات.", "This is a legacy entry saved for all tracks.")}
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {availableTracks.map(track => (
                        <label key={track.value} className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                          <input
                            type="checkbox"
                            name="tracks"
                            value={track.value}
                            checked={curriculumTracks.includes(track.value)}
                            onChange={event => toggleCurriculumTrack(track.value, event.target.checked)}
                            className="h-4 w-4 accent-teal-600"
                          />
                          <span>{ar ? track.ar : track.en}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                    </>
                  )}

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="mb-1.5 block text-xs font-bold text-slate-600">
                      {t("المادة الدراسية", "Curriculum subject")}
                    </label>
                    <select
                      name="subjectId"
                      required
                      value={curriculumSubjectId}
                      onChange={event => setCurriculumSubjectId(event.target.value)}
                      className={input}
                    >
                      <option value="">{t("اختر المادة", "Select subject")}</option>
                      {subjectsForStage
                        .map(subject => {
                          const alreadyAdded = eligibleCurriculumEntries.some(entry =>
                            entry.subjectId === subject.id &&
                            !currentCurriculumEntryIds.has(entry.id)
                          );

                          return (
                            <option key={subject.id} value={subject.id}>
                              {ar ? subject.nameAr : subject.nameEn}
                              {alreadyAdded ? ` — ${t("مضافة بالفعل", "Already added")}` : ""}
                            </option>
                          );
                        })}
                    </select>

                    {props.subjects.length === 0 && (
                      <p className="mt-2 text-xs text-amber-600">
                        {t("لا توجد مواد معرفة حتى الآن. أضف المواد أولاً من إدارة المواد.", "No subjects are available yet. Add subjects first from Subject Management.")}
                      </p>
                    )}

                    {curriculumSubjectId && eligibleCurriculumEntries.some(entry =>
                      entry.subjectId === curriculumSubjectId &&
                      !currentCurriculumEntryIds.has(entry.id)
                    ) && (
                      <p className="mt-1 text-xs font-semibold text-amber-600">
                        {t("هذه المادة مضافة بالفعل لنفس الاختيارات.", "This subject is already assigned to this selection.")}
                      </p>
                    )}
                  </div>

                  <input
                    name="nameAr"
                    placeholder={t("اسم مخصص بالعربي (اختياري)", "Custom Arabic name (optional)")}
                    defaultValue={editingCurriculum?.entry.nameAr ?? ""}
                    className={input}
                  />
                  <input
                    name="nameEn"
                    placeholder={t("اسم مخصص بالإنجليزي (اختياري)", "Custom English name (optional)")}
                    defaultValue={editingCurriculum?.entry.nameEn ?? ""}
                    className={input}
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button className={primary}>{editingCurriculum ? t("حفظ التعديلات", "Save changes") : t("إضافة للمنهج", "Add to curriculum")}</button>
                  {editingCurriculum && (
                    <button type="button" onClick={resetCurriculumForm} className={secondary}>{t("إلغاء", "Cancel")}</button>
                  )}
                </div>
              </form>

              <div className={`${panel} overflow-hidden`}>
                <div className="border-b border-slate-100 px-5 py-4">
                  <h3 className="font-black">{t("عناصر المنهج الحالية", "Current curriculum entries")}</h3>
                  <p className="mt-1 text-xs text-slate-400">{filteredCurriculum.length} {t("سجل", "entries")}</p>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredCurriculum.map(group => {
                    const entry = group.entry;
                    const trackLabels = group.tracks.map(track =>
                      curriculumTrackOptions.find(option => option.value === track)
                    ).filter(Boolean);

                    return (
                      <article key={entry.id} className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-slate-50/70">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xl">{entry.subject.icon}</div>
                          <div className="min-w-0">
                            <h4 className="font-black">{entry.nameAr || entry.nameEn ? (ar ? entry.nameAr || entry.subject.nameAr : entry.nameEn || entry.subject.nameEn) : (ar ? entry.subject.nameAr : entry.subject.nameEn)}</h4>
                            <p className="mt-1 text-xs text-slate-500">
                              {entry.stage === "PREPARATORY" ? t("إعدادي", "Preparatory") : t("ثانوي", "Secondary")} · {t("الصف", "Grade")} {entry.grade}
                              {" · "}{entry.system}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-500">
                              <span className="rounded-lg bg-teal-50 px-2 py-1 text-teal-700">{t("المسارات", "Tracks")}:</span>
                              {trackLabels.map(track => (
                                <span key={track!.value} className="rounded-lg bg-slate-100 px-2 py-1">{ar ? track!.ar : track!.en}</span>
                              ))}
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-400">
                              <span className="rounded-lg bg-slate-100 px-2 py-1">{entry.category}</span>
                              <span>{t("الترتيب", "Order")}: {entry.position}</span>
                              <span>· {entry.subject.slug}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditingCurriculum(group)}
                            className={secondary}
                          >{t("تعديل", "Edit")}</button>
                          <form action={deleteCurriculumEntryAction} onSubmit={e => {
                            if (!window.confirm(t("هل تريد حذف المادة من كل المسارات التابعة لها؟", "Delete this subject from all its tracks?"))) e.preventDefault();
                          }}>
                            <input type="hidden" name="id" value={entry.id}/>
                            <button className={danger}>{t("حذف", "Delete")}</button>
                          </form>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {filteredCurriculum.length === 0 && (
                  <Empty>{t("لا توجد عناصر منهج مطابقة للبحث", "No matching curriculum entries")}</Empty>
                )}
              </div>
            </>}

            {tab === "courses" && <>
              <form action={saveCourseAction} key={editingCourse?.id ?? "new-course"} className={`${panel} mb-6 p-5 sm:p-6`}>
                <div className="mb-5"><h3 className="font-black">{editingCourse ? t("تعديل الكورس", "Edit course") : t("إنشاء كورس جديد", "Create a new course")}</h3><p className="mt-1 text-xs text-slate-400">{t("اربط الكورس بمدرس معتمد ومادة دراسية", "Assign an approved teacher and a subject")}</p></div>
                <input type="hidden" name="id" value={editingCourse?.id ?? ""}/>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <input name="title" required placeholder={t("عنوان الكورس", "Course title")} defaultValue={editingCourse?.title ?? ""} className={input}/>
                  <input name="price" type="number" min="0" step="0.01" placeholder={t("السعر", "Price")} defaultValue={editingCourse?.price ?? "0"} className={input}/>
                  <select name="teacherId" required defaultValue={editingCourse?.teacherId ?? ""} className={input}><option value="">{t("اختر المدرس", "Select teacher")}</option>{props.teachers.filter(x => x.applicationStatus === "APPROVED").map(x => <option key={x.id} value={x.id}>{x.user.name}</option>)}</select>
                  <select name="subjectId" required defaultValue={editingCourse?.subjectId ?? ""} className={input}><option value="">{t("اختر المادة", "Select subject")}</option>{props.subjects.map(s => <option key={s.id} value={s.id}>{ar ? s.nameAr : s.nameEn}</option>)}</select>
                  <select name="stage" defaultValue={editingCourse?.stage ?? "PREPARATORY"} className={input}><option value="PREPARATORY">{t("إعدادي", "Preparatory")}</option><option value="SECONDARY">{t("ثانوي", "Secondary")}</option></select>
                  <select name="grade" defaultValue={String(editingCourse?.grade ?? 1)} className={input}><option value="1">{t("الصف الأول", "Grade 1")}</option><option value="2">{t("الصف الثاني", "Grade 2")}</option><option value="3">{t("الصف الثالث", "Grade 3")}</option></select>
                  <textarea name="description" placeholder={t("وصف الكورس", "Course description")} defaultValue={editingCourse?.description ?? ""} className={`${input} min-h-12 lg:col-span-2`}/>
                  <select name="isPublished" defaultValue={String(editingCourse?.isPublished ?? false)} className={input}><option value="false">{t("غير منشور", "Unpublished")}</option><option value="true">{t("منشور", "Published")}</option></select>
                </div>
                <div className="mt-4 flex flex-wrap gap-2"><button className={primary}>{t("حفظ الكورس", "Save course")}</button>{editingCourse && <button type="button" onClick={() => setEditingCourse(null)} className={secondary}>{t("إلغاء", "Cancel")}</button>}</div>
              </form>
              <div className={`${panel} overflow-hidden`}>
                <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-black">{t("قائمة الكورسات", "Course catalog")}</h3><p className="mt-1 text-xs text-slate-400">{filteredCourses.length} {t("كورس", "courses")}</p></div>
                <div className="divide-y divide-slate-100">{filteredCourses.map(c => <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 p-5 transition hover:bg-slate-50/70">
                  <div className="flex min-w-0 items-center gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-xl text-indigo-700">▤</div><div className="min-w-0"><h4 className="truncate font-black">{c.title}</h4><p className="mt-1 text-xs text-slate-500">{c.teacher.user.name} · {ar ? c.subject.nameAr : c.subject.nameEn}</p><div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-400"><span>{c._count.lessons} {t("درس", "lessons")}</span><span>·</span><span>{c._count.enrollments} {t("اشتراك", "enrollments")}</span><span>·</span><span>{c.price}</span></div></div></div>
                  <div className="flex flex-wrap items-center gap-2"><Status value={c.isPublished ? "APPROVED" : "PENDING"} ar={ar}/><form action={toggleCoursePublicationAction} onSubmit={e => { if (!window.confirm(c.isPublished ? t("هل تريد إلغاء نشر هذا الكورس؟", "Unpublish this course?") : t("هل راجعت الكورس وتوافق على نشره؟", "Have you reviewed and approved this course for publication?"))) e.preventDefault(); }}><input type="hidden" name="id" value={c.id}/><input type="hidden" name="isPublished" value={String(!c.isPublished)}/><button className={c.isPublished ? secondary : primary}>{c.isPublished ? t("إلغاء النشر", "Unpublish") : t("موافقة ونشر", "Approve & Publish")}</button></form><button onClick={() => { setEditingCourse(c); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={secondary}>{t("تعديل", "Edit")}</button><form action={deleteCourseAction} onSubmit={e => { if (!window.confirm(t("حذف الكورس وكل الدروس والمحاضرات والتسجيلات المرتبطة به؟", "Delete this course and its lessons, sessions and enrollments?"))) e.preventDefault(); }}><input type="hidden" name="id" value={c.id}/><button className={danger}>{t("حذف", "Delete")}</button></form></div>
                </div>)}</div>
                {filteredCourses.length === 0 && <Empty>{t("لا توجد كورسات مطابقة", "No matching courses")}</Empty>}
              </div>
            </>}

            {tab === "sessions" && <>
              <form action={saveLiveSessionAction} key={editingSession?.id ?? "new-session"} className={`${panel} mb-6 p-5 sm:p-6`}>
                <div className="mb-5"><h3 className="font-black">{editingSession ? t("تعديل المحاضرة المباشرة", "Edit live session") : t("جدولة محاضرة مباشرة", "Schedule a live session")}</h3><p className="mt-1 text-xs text-slate-400">{t("حدد الكورس والموعد ورابط الاجتماع", "Set course, schedule and meeting link")}</p></div>
                <input type="hidden" name="id" value={editingSession?.id ?? ""}/>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <input name="title" required placeholder={t("عنوان المحاضرة المباشرة", "Live session title")} defaultValue={editingSession?.title ?? ""} className={input}/>
                  <select name="courseId" required defaultValue={editingSession?.courseId ?? ""} className={input}><option value="">{t("اختر الكورس", "Select course")}</option>{props.courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
                  <input name="startsAt" required type="datetime-local" defaultValue={editingSession ? new Date(editingSession.startsAt).toISOString().slice(0,16) : ""} className={input}/>
                  <input name="durationMinutes" required type="number" min="1" max="1440" placeholder={t("المدة بالدقائق", "Duration in minutes")} defaultValue={editingSession?.durationMinutes ?? 60} className={input}/>
                  <input name="meetingUrl" type="url" placeholder="Meeting URL" defaultValue={editingSession?.meetingUrl ?? ""} className={input}/>
                  <input name="recordingUrl" type="url" placeholder="Recording URL" defaultValue={editingSession?.recordingUrl ?? ""} className={input}/>
                </div>
                <div className="mt-4 flex flex-wrap gap-2"><button className={primary}>{t("حفظ المحاضرة المباشرة", "Save live session")}</button>{editingSession && <button type="button" onClick={() => setEditingSession(null)} className={secondary}>{t("إلغاء", "Cancel")}</button>}</div>
              </form>
              <div className={`${panel} overflow-hidden`}>
                <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-black">{t("جدول المحاضرات المباشرة", "Live session schedule")}</h3><p className="mt-1 text-xs text-slate-400">{filteredSessions.length} {t("محاضرة مباشرة", "live sessions")}</p></div>
                <div className="divide-y divide-slate-100">{filteredSessions.map(s => <article key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-slate-50/70">
                  <div className="flex min-w-0 items-center gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-xl text-teal-700">◉</div><div className="min-w-0"><h4 className="truncate font-black">{s.title}</h4><p className="mt-1 text-xs text-slate-500">{s.course.title}</p><p className="mt-1 text-[11px] text-slate-400">{new Date(s.startsAt).toLocaleString(ar ? "ar-EG" : "en-US")} · {s.durationMinutes} {t("دقيقة", "min")}</p></div></div>
                  <div className="flex flex-wrap items-center gap-2"><Status value={s.status} ar={ar}/><button onClick={() => { setEditingSession(s); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={secondary}>{t("تعديل", "Edit")}</button>
                    <form action={updateLiveSessionStatusAction} className="flex gap-1"><input type="hidden" name="id" value={s.id}/><select name="status" defaultValue={s.status} className="max-w-32 rounded-lg border border-slate-200 bg-white p-2 text-xs"><option value="SCHEDULED">{t("مجدولة", "Scheduled")}</option><option value="LIVE">{t("مباشرة", "Live")}</option><option value="ENDED">{t("انتهت", "Ended")}</option><option value="CANCELLED">{t("ملغاة", "Cancelled")}</option></select><button className={primary}>{t("تحديث", "Update")}</button></form>
                    <form action={deleteLiveSessionAction} onSubmit={e => { if (!window.confirm(t("حذف المحاضرة المباشرة؟", "Delete this live session?"))) e.preventDefault(); }}><input type="hidden" name="id" value={s.id}/><button className={danger}>{t("حذف", "Delete")}</button></form>
                  </div>
                </article>)}</div>
                {filteredSessions.length === 0 && <Empty>{t("لا توجد محاضرات مطابقة", "No matching sessions")}</Empty>}
              </div>
            </>}
          </section>
          <footer className="border-t border-slate-200/80 px-5 py-5 text-center text-[11px] text-slate-400 lg:px-10">© {new Date().getFullYear()} EduHub · {t("لوحة إدارة المنصة", "Platform administration")}</footer>
        </div>
      </div>
    </main>
  );
}
