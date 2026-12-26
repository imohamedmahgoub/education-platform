"use client";

import RoleArt from "@/components/shared/RoleArt";
import Link from "next/link";
import { useLanguage } from "@/app/language-provider";
import { logoutAction } from "@/lib/auth/actions";

type Props = {
  name: string;
  students: number;
  teachers: number;
  pendingTeachers: number;
  approvedTeachers: number;
  rejectedTeachers: number;
  admins: number;
  courses: number;
  publishedCourses: number;
  subjects: number;
  sessions: number;
  monthlyRegistrations: { label: string; count: number }[];
};

export default function AdminHomeContent(props: Props) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const t = (a: string, e: string) => ar ? a : e;

  const accountDistribution = [
    { label: t("الطلاب", "Students"), value: props.students, color: "bg-violet-500" },
    { label: t("المدرسون", "Teachers"), value: props.teachers, color: "bg-teal-500" },
    { label: t("الأدمن", "Admins"), value: props.admins, color: "bg-amber-500" },
  ];

  const teacherStatuses = [
    { label: t("قيد المراجعة", "Pending"), value: props.pendingTeachers, color: "bg-amber-500" },
    { label: t("تمت الموافقة", "Approved"), value: props.approvedTeachers, color: "bg-emerald-500" },
    { label: t("مرفوض", "Rejected"), value: props.rejectedTeachers, color: "bg-red-500" },
  ];

  const courseStatuses = [
    { label: t("منشورة", "Published"), value: props.publishedCourses, color: "bg-teal-500" },
    { label: t("غير منشورة", "Unpublished"), value: Math.max(0, props.courses - props.publishedCourses), color: "bg-slate-400" },
  ];

  const maxMonthly = Math.max(...props.monthlyRegistrations.map(x => x.count), 1);
  const monthlyPoints = props.monthlyRegistrations.map((item, index) => {
    const x = 35 + index * (530 / Math.max(props.monthlyRegistrations.length - 1, 1));
    const y = 145 - (item.count / maxMonthly) * 112;
    return `${x},${y}`;
  }).join(" ");

  const stats = [
    { label: t("الطلاب", "Students"), value: props.students, icon: "♙", color: "bg-violet-50 text-violet-700" },
    { label: t("المدرسون", "Teachers"), value: props.teachers, icon: "♧", color: "bg-teal-50 text-teal-800" },
    { label: t("طلبات قيد المراجعة", "Pending applications"), value: props.pendingTeachers, icon: "◷", color: "bg-amber-50 text-amber-700" },
    { label: t("الكورسات", "Courses"), value: props.courses, icon: "▣", color: "bg-teal-50 text-teal-700" },
    { label: t("الكورسات المنشورة", "Published courses"), value: props.publishedCourses, icon: "✓", color: "bg-emerald-50 text-emerald-700" },
    { label: t("المواد الدراسية", "Subjects"), value: props.subjects, icon: "▤", color: "bg-orange-50 text-orange-700" },
    { label: t("المحاضرات المباشرة", "Live sessions"), value: props.sessions, icon: "◉", color: "bg-teal-50 text-teal-800" },
  ];

  const shortcuts = [
    { title: t("لوحة التحكم", "Admin dashboard"), description: t("إدارة جميع أقسام المنصة", "Manage all platform sections"), href: "/admin", icon: "⌂" },
    { title: t("طلبات المدرسين", "Teacher applications"), description: t("مراجعة طلبات الانضمام والموافقة عليها", "Review and approve teacher applications"), href: "/admin?tab=teachers", icon: "♙" },
    { title: t("المستخدمون والطلاب", "Users and students"), description: t("استعراض الحسابات وإدارة الطلاب", "Browse accounts and manage students"), href: "/admin?tab=users", icon: "♧" },
    { title: t("إدارة الكورسات", "Course management"), description: t("إضافة وتعديل ونشر الكورسات", "Create, edit and publish courses"), href: "/admin?tab=courses", icon: "▣" },
  ];

  return (
    <main dir={ar ? "rtl" : "ltr"} className="admin-home min-h-screen bg-[#F4F7FB] text-slate-800">
      <RoleArt role="admin" />
      <header className="border-b border-slate-200 bg-[#123534] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-teal-300">EDUHUB · ADMIN</p>
            <h1 className="mt-1 text-xl font-black sm:text-2xl">{t("مساحة إدارة المنصة", "Platform administration")}</h1>
          </div>
          <form action={logoutAction}>
            <button className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-bold transition hover:bg-white/10">
              {t("تسجيل الخروج", "Log out")}
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <section className="rounded-3xl bg-gradient-to-br from-[#123534] to-[#203B5B] p-7 text-white shadow-xl sm:p-10">
          <p className="text-sm font-semibold text-teal-300">{t("مرحبًا بعودتك", "Welcome back")}</p>
          <h2 className="mt-2 text-3xl font-black sm:text-4xl">{props.name}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            {t("دي مساحة العمل الخاصة بإدارة EduHub. من هنا تقدر تتابع المنصة وتدير الطلاب والمدرسين والمحتوى التعليمي.", "This is your dedicated EduHub workspace. Monitor the platform and manage students, teachers and educational content from here.")}
          </p>
          <Link href="/admin" className="mt-6 inline-flex rounded-xl bg-[#00A6A6] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#008B8B]">
            {t("فتح لوحة التحكم", "Open admin dashboard")} →
          </Link>
        </section>

        <section className="mt-9">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-widest text-teal-700">{t("نظرة عامة", "Overview")}</p>
            <h2 className="mt-1 text-2xl font-black">{t("إحصائيات المنصة", "Platform statistics")}</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(item => (
              <div key={item.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${item.color}`}>{item.icon}</span>
                  <span className="text-3xl font-black tabular-nums text-[#123534]">{item.value}</span>
                </div>
                <p className="mt-4 text-sm font-bold text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-widest text-teal-700">{t("تحليلات المنصة", "Platform analytics")}</p>
            <h2 className="mt-1 text-2xl font-black">{t("نظرة أعمق على الإحصائيات", "A closer look at platform data")}</h2>
            <p className="mt-2 text-sm text-slate-500">{t("الرسوم التالية مبنية على البيانات المسجلة فعليًا.", "Charts are based on actual database records.")}</p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="font-black text-[#123534]">{t("توزيع الحسابات", "Account distribution")}</h3>
              <p className="mt-1 text-xs text-slate-400">{t("حسب نوع الحساب", "By account type")}</p>
              <div className="mt-6 space-y-5">
                {accountDistribution.map(item => {
                  const total = accountDistribution.reduce((sum, x) => sum + x.value, 0);
                  const percent = total ? item.value / total * 100 : 0;
                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                        <span className="flex items-center gap-2 font-bold text-slate-600"><span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />{item.label}</span>
                        <span className="font-black tabular-nums text-[#123534]">{item.value.toLocaleString()} <span className="text-xs font-medium text-slate-400">({percent.toFixed(1)}%)</span></span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="font-black text-[#123534]">{t("حالات طلبات المدرسين", "Teacher application status")}</h3>
              <p className="mt-1 text-xs text-slate-400">{t("توزيع جميع طلبات الانضمام", "Breakdown of teacher applications")}</p>
              <div className="mt-6 space-y-5">
                {teacherStatuses.map(item => {
                  const total = teacherStatuses.reduce((sum, x) => sum + x.value, 0);
                  const percent = total ? item.value / total * 100 : 0;
                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                        <span className="font-bold text-slate-600">{item.label}</span>
                        <span className="font-black tabular-nums text-[#123534]">{item.value.toLocaleString()} <span className="text-xs font-medium text-slate-400">({percent.toFixed(1)}%)</span></span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
                {teacherStatuses.every(x => x.value === 0) && <p className="py-5 text-center text-sm text-slate-400">{t("لا توجد طلبات مدرسين حتى الآن", "No teacher applications yet")}</p>}
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="font-black text-[#123534]">{t("حالة الكورسات", "Course publication status")}</h3>
              <p className="mt-1 text-xs text-slate-400">{t("مقارنة الكورسات المنشورة وغير المنشورة", "Published versus unpublished courses")}</p>
              <div className="mt-6 space-y-5">
                {courseStatuses.map(item => {
                  const percent = props.courses ? item.value / props.courses * 100 : 0;
                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                        <span className="flex items-center gap-2 font-bold text-slate-600"><span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />{item.label}</span>
                        <span className="font-black tabular-nums text-[#123534]">{item.value.toLocaleString()} <span className="text-xs font-medium text-slate-400">({percent.toFixed(1)}%)</span></span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${item.color}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
                {props.courses === 0 && <p className="py-5 text-center text-sm text-slate-400">{t("لم تتم إضافة كورسات بعد", "No courses have been added yet")}</p>}
              </div>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h3 className="font-black text-[#123534]">{t("نمو التسجيلات", "Registration growth")}</h3>
              <p className="mt-1 text-xs text-slate-400">{t("عدد الحسابات الجديدة خلال آخر 6 شهور", "New accounts over the last 6 months")}</p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{t("أحدث شهر", "Latest month")}</span>
                <span className="text-2xl font-black tabular-nums text-[#123534]">{(props.monthlyRegistrations[props.monthlyRegistrations.length - 1]?.count ?? 0).toLocaleString()}</span>
              </div>
              <svg viewBox="0 0 600 175" role="img" aria-label={t("رسم بياني لنمو التسجيلات", "Registration growth chart")} className="mt-3 h-40 w-full overflow-visible">
                {[33, 89, 145].map(y => <line key={y} x1="25" x2="575" y1={y} y2={y} stroke="#E2E8F0" strokeDasharray="4 6" />)}
                <polyline points={monthlyPoints} fill="none" stroke="#00A6A6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                {props.monthlyRegistrations.map((item, index) => {
                  const x = 35 + index * (530 / Math.max(props.monthlyRegistrations.length - 1, 1));
                  const y = 145 - (item.count / maxMonthly) * 112;
                  return <g key={`${item.label}-${index}`}>
                    <circle cx={x} cy={y} r="5" fill="#00A6A6" stroke="white" strokeWidth="2" />
                    <text x={x} y="166" textAnchor="middle" fontSize="12" fill="#64748B">{item.label}</text>
                  </g>;
                })}
              </svg>
              {props.monthlyRegistrations.every(x => x.count === 0) && <p className="text-center text-xs text-slate-400">{t("لا توجد تسجيلات خلال الفترة المحددة", "No registrations during this period")}</p>}
            </article>
          </div>
        </section>

        <section className="mt-10">
          <p className="text-xs font-black uppercase tracking-widest text-teal-700">{t("الوصول السريع", "Quick access")}</p>
          <h2 className="mb-5 mt-1 text-2xl font-black">{t("إدارة المنصة", "Manage your platform")}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {shortcuts.map(item => (
              <Link key={item.title} href={item.href} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E7F7F6] text-2xl font-bold text-teal-700">{item.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-black text-[#123534]">{item.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-slate-500">{item.description}</span>
                </span>
                <span className="text-xl text-slate-300 transition group-hover:text-teal-600">←</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
