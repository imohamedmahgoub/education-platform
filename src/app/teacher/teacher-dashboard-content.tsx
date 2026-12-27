"use client";

import Logo from "@/components/shared/Logo";
import { DeveloperArt } from "@/app/admin/admin-visuals";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/language-provider";
import { logoutAction } from "@/lib/auth/actions";
import { updateTeacherProfileAction } from "@/lib/auth/teacher-profile-actions";
import TeacherAvatarUpload from "./teacher-avatar-upload";
import {
  saveTeacherCourseAction,
  deleteTeacherCourseAction,
  createTeacherLessonAction,
  updateTeacherLessonAction,
  deleteTeacherLessonAction,
} from "@/lib/auth/teacher-course-actions";
import {
  saveTeacherSessionAction,
  updateTeacherSessionStatusAction,
  deleteTeacherSessionAction,
} from "@/lib/auth/teacher-session-actions";

type Props = {
  name: string;
  email: string | null;
  unreadNotificationsCount: number;
  profile: {
    bio: string | null;
    avatarUrl: string | null;
    qualification: string | null;
    experienceYears: number | null;
  };
  stats: {
    totalCourses: number;
    publishedCourses: number;
    totalLessons: number;
    totalEnrollments: number;
    upcomingSessions: number;
    liveSessions: number;
  };
  subjects: { id: string; nameAr: string; nameEn: string }[];
  courses: {
    id: string;
    title: string;
    description: string;
    price: string;
    stage: string;
    grade: number;
    subjectId: string;
    lessonsList: {
      id: string;
      title: string;
      videoUrl: string | null;
      durationSeconds: number | null;
      position: number;
    }[];
    isPublished: boolean;
    updatedAt: string;
    subjectAr: string;
    subjectEn: string;
    subjectIcon: string;
    lessons: number;
    students: number;
  }[];
  sessions: {
    id: string;
    courseId: string;
    title: string;
    startsAt: string;
    durationMinutes: number;
    status: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED";
    meetingUrl: string | null;
    recordingUrl: string | null;
    courseTitle: string;
  }[];
  enrollments: {
    id: string;
    studentName: string;
    courseTitle: string;
    enrolledAt: string;
  }[];
};

const content = {
  ar: {
    dashboard: "لوحة التحكم",
    switchLanguage: "English",
    courses: "كورساتي",
    sessions: "المحاضرات المباشرة",
    students: "الطلاب",
    profile: "الملف الشخصي",
    logout: "تسجيل الخروج",
    workspace: "مساحة المدرس",
    welcome: "أهلاً بيك،",
    subtitle: "دي مساحتك لإدارة المحتوى التعليمي ومتابعة طلابك.",
    overview: "نظرة عامة",
    totalCourses: "إجمالي الكورسات",
    published: "كورسات منشورة",
    lessons: "إجمالي الدروس المسجلة",
    studentsCount: "اشتراكات الطلاب",
    upcoming: "محاضرات قادمة",
    live: "محاضرات مباشرة",
    recentCourses: "أحدث الكورسات",
    viewAll: "عرض الكل",
    noCourses: "لسه مفيش كورسات. ابدأ بإنشاء أول كورس ليك.",
    course: "الكورس",
    subject: "المادة",
    lessonCount: "الدروس المسجلة",
    studentCount: "الاشتراكات",
    status: "الحالة",
    active: "منشور",
    draft: "مسودة",
    upcomingSessions: "المحاضرات المباشرة القادمة",
    noSessions: "مفيش محاضرات مباشرة مضافة لحد دلوقتي.",
    createSession: "جدولة محاضرة مباشرة جديدة",
    editSession: "تعديل المحاضرة المباشرة",
    saveSession: "حفظ المحاضرة المباشرة",
    sessionTitle: "عنوان المحاضرة المباشرة",
    chooseCourse: "اختر الكورس",
    sessionDate: "موعد المحاضرة المباشرة",
    meetingUrl: "رابط الاجتماع المباشر HTTPS (اختياري)",
    recordingUrl: "رابط التسجيل HTTPS (اختياري)",
    sessionStatus: "حالة المحاضرة المباشرة",
    scheduled: "مجدولة",
    liveStatus: "مباشرة",
    ended: "انتهت",
    cancelled: "ملغاة",
    updateStatus: "تحديث الحالة",
    deleteSession: "حذف المحاضرة المباشرة",
    deleteSessionConfirm: "هل أنت متأكد من حذف المحاضرة المباشرة؟",
    noCoursesForSession: "أنشئ كورسًا أولًا قبل جدولة محاضرة مباشرة.",
    recentStudents: "كل الطلاب المسجلين في كورساتك",
    noStudents: "لسه مفيش اشتراكات في كورساتك.",
    student: "الطالب",
    enrolledCourse: "الكورس",
    date: "تاريخ الاشتراك",
    quickActions: "اختصارات سريعة",
    createCourse: "إنشاء كورس",
    manageCourses: "إدارة الكورسات",
    manageSessions: "إدارة المحاضرات المباشرة",
    myProfile: "بيانات المدرس",
    experience: "سنوات الخبرة",
    years: "سنة",
    qualification: "المؤهل",
    noQualification: "لم تتم إضافة المؤهل بعد",
    noBio: "أضف نبذة عن خبراتك وتخصصاتك.",
    profileBio: "نبذة عنك",
    profileBioPlaceholder: "اكتب نبذة مختصرة عن خبراتك وطريقة تدريسك...",
    profileQualification: "المؤهل الدراسي",
    profileExperience: "سنوات الخبرة",
    saveProfile: "حفظ بيانات الملف الشخصي",
    profileEditHint: "حدّث بياناتك ليتمكن الطلاب من التعرف على خبراتك بشكل أفضل.",
    today: "اليوم",
    menu: "القائمة الرئيسية",
    emptyProfile: "أكمل بيانات ملفك الشخصي",
    greeting: "نتمنى لك يومًا مليئًا بالإنجاز!",
    courseManagement: "إدارة المحتوى التعليمي",
    createFirstCourse: "إنشاء كورس جديد",
    courseTitle: "اسم الكورس",
    courseDescription: "وصف الكورس",
    coursePrice: "السعر",
    chooseSubject: "اختر المادة",
    stage: "المرحلة الدراسية",
    preparatory: "إعدادي",
    secondary: "ثانوي",
    grade: "الصف",
    saveCourse: "حفظ الكورس",
    updateCourse: "حفظ التعديلات",
    deleteCourse: "حذف الكورس",
    courseDraftNote: "الكورسات الجديدة تُحفظ كمسودات، والنشر متاح للأدمن بعد المراجعة.",
    lessonsManagement: "إدارة الدروس المسجلة",
    addLesson: "إضافة درس مسجل",
    lessonTitle: "عنوان الدرس المسجل",
    videoLink: "رابط الفيديو HTTPS",
    duration: "مدة الفيديو بالدقائق (اختياري)",
    saveLesson: "حفظ الدرس المسجل",
    deleteLesson: "حذف الدرس المسجل",
    noLessonsYet: "لا توجد دروس مسجلة في هذا الكورس حتى الآن.",
    noSubjects: "لا توجد مواد مرتبطة بحسابك. تواصل مع الإدارة لإضافة المواد إلى ملفك.",
    videoLinkNote: "أضف رابط YouTube حاليًا. هنحاول نحدد مدة الفيديو تلقائيًا، وتقدر تدخلها يدويًا لو المدة ما ظهرتش. رفع الفيديوهات هيكون متاحًا لاحقًا.",
    publishedLocked: "هذا الكورس منشور. تعديل المحتوى لا يغيّر حالة النشر.",
    deleteConfirm: "هل أنت متأكد من حذف هذا الكورس؟ لا يمكن حذف كورس لديه اشتراكات أو محاضرات مباشرة.",
    lessonDeleteConfirm: "هل تريد حذف هذا الدرس المسجل؟",
  },
  en: {
    dashboard: "Dashboard",
    switchLanguage: "العربية",
    courses: "My Courses",
    sessions: "Live Sessions",
    students: "Students",
    profile: "My Profile",
    logout: "Log out",
    workspace: "Teacher Workspace",
    welcome: "Welcome back,",
    subtitle: "Your space to manage learning content and follow your students.",
    overview: "Overview",
    totalCourses: "Total Courses",
    published: "Published Courses",
    lessons: "Recorded Lessons",
    studentsCount: "Student Enrollments",
    upcoming: "Upcoming Sessions",
    live: "Live Sessions",
    recentCourses: "Recent Courses",
    viewAll: "View all",
    noCourses: "No courses yet. Start creating your first course.",
    course: "Course",
    subject: "Subject",
    lessonCount: "Recorded Lessons",
    studentCount: "Enrollments",
    status: "Status",
    active: "Published",
    draft: "Draft",
    upcomingSessions: "Upcoming Live Sessions",
    noSessions: "No sessions have been added yet.",
    createSession: "Schedule a new live session",
    editSession: "Edit live session",
    saveSession: "Save live session",
    sessionTitle: "Live session title",
    chooseCourse: "Choose course",
    sessionDate: "Live session date and time",
    meetingUrl: "Live meeting HTTPS URL (optional)",
    recordingUrl: "Recording HTTPS URL (optional)",
    sessionStatus: "Live session status",
    scheduled: "Scheduled",
    liveStatus: "Live",
    ended: "Ended",
    cancelled: "Cancelled",
    updateStatus: "Update status",
    deleteSession: "Delete live session",
    deleteSessionConfirm: "Are you sure you want to delete this live session?",
    noCoursesForSession: "Create a course before scheduling a live session.",
    recentStudents: "All Enrolled Students",
    noStudents: "No enrollments in your courses yet.",
    student: "Student",
    enrolledCourse: "Course",
    date: "Enrollment Date",
    quickActions: "Quick Actions",
    createCourse: "Create Course",
    manageCourses: "Manage Courses",
    manageSessions: "Manage Live Sessions",
    myProfile: "Teacher Profile",
    experience: "Experience",
    years: "years",
    qualification: "Qualification",
    noQualification: "No qualification added yet",
    noBio: "Add a short bio about your experience and subjects.",
    profileBio: "About You",
    profileBioPlaceholder: "Write a short introduction about your experience and teaching approach...",
    profileQualification: "Qualification",
    profileExperience: "Years of Experience",
    saveProfile: "Save Profile",
    profileEditHint: "Keep your profile up to date so students can learn more about your experience.",
    today: "Today",
    menu: "Main Menu",
    emptyProfile: "Complete your profile",
    greeting: "Wishing you a productive day!",
    courseManagement: "Learning Content Management",
    createFirstCourse: "Create a new course",
    courseTitle: "Course title",
    courseDescription: "Course description",
    coursePrice: "Price",
    chooseSubject: "Choose subject",
    stage: "Education stage",
    preparatory: "Preparatory",
    secondary: "Secondary",
    grade: "Grade",
    saveCourse: "Save course",
    updateCourse: "Save changes",
    deleteCourse: "Delete course",
    courseDraftNote: "New courses are saved as drafts. An admin reviews and publishes them.",
    lessonsManagement: "Manage recorded lessons",
    addLesson: "Add recorded lesson",
    lessonTitle: "Recorded lesson title",
    videoLink: "HTTPS video URL",
    duration: "Video duration in minutes (optional)",
    saveLesson: "Save recorded lesson",
    deleteLesson: "Delete recorded lesson",
    noLessonsYet: "No recorded lessons in this course yet.",
    noSubjects: "No subjects are assigned to your profile. Contact the administration.",
    videoLinkNote: "Add a YouTube link for now. We will try to detect its duration automatically; you can enter it manually if detection is unavailable. Video uploads will be added later.",
    publishedLocked: "This course is published. Editing its content does not change its publication status.",
    deleteConfirm: "Delete this course? Courses with enrollments or live sessions cannot be deleted.",
    lessonDeleteConfirm: "Delete this recorded lesson?",
  },
};

function formatDate(value: string, language: "ar" | "en") {
  return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value: string, language: "ar" | "en") {
  return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function toDateTimeLocal(value: string) {
  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

export default function TeacherDashboardContent(props: Props) {
  const { language, setLanguage } = useLanguage();
  const t = content[language];
  const isArabic = language === "ar";
  const [activeSection, setActiveSection] = useState("overview");
  const activeSectionRef = useRef("overview");
  const pendingSectionRef = useRef<string | null>(null);

  const activateSection = (id: string) => {
    activeSectionRef.current = id;
    setActiveSection(id);
  };

  useEffect(() => {
    const sectionIds = [
      "overview",
      "course-management",
      "sessions",
      "students",
      "profile",
    ];

    let frame = 0;

    const updateActiveSection = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;

        const pendingId = pendingSectionRef.current;

        if (pendingId) {
          const pendingElement = document.getElementById(pendingId);
          const reachedPageBottom =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 2;

          if (
            pendingElement &&
            pendingElement.getBoundingClientRect().top > 150 &&
            !reachedPageBottom
          ) {
            if (activeSectionRef.current !== pendingId) {
              activeSectionRef.current = pendingId;
              setActiveSection(pendingId);
            }
            return;
          }

          pendingSectionRef.current = null;
        }

        const candidates = sectionIds
          .map((id) => {
            const element = document.getElementById(id);
            return element
              ? { id, top: element.getBoundingClientRect().top }
              : null;
          })
          .filter(
            (item): item is { id: string; top: number } =>
              item !== null && item.top <= 150
          );

        if (candidates.length === 0) {
          if (activeSectionRef.current !== "overview") {
            activeSectionRef.current = "overview";
            setActiveSection("overview");
          }
          return;
        }

        const nearestTop = Math.max(...candidates.map((item) => item.top));
        const tiedCandidates = candidates.filter(
          (item) => Math.abs(item.top - nearestTop) < 2
        );

        const currentCandidate = tiedCandidates.find(
          (item) => item.id === activeSectionRef.current
        );

        const nextSection = currentCandidate?.id ?? tiedCandidates[0].id;

        if (activeSectionRef.current !== nextSection) {
          activeSectionRef.current = nextSection;
          setActiveSection(nextSection);
        }
      });
    };

    const initialFrame = window.requestAnimationFrame(updateActiveSection);
    window.addEventListener("scroll", updateActiveSection, { passive: true });

    return () => {
      window.cancelAnimationFrame(initialFrame);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateActiveSection);
    };
  }, []);

  const navItems = [
    { label: t.dashboard, href: "#overview", icon: "⌂" },
    { label: t.courses, href: "#course-management", icon: "▤" },
    { label: t.sessions, href: "#sessions", icon: "◷" },
    { label: t.students, href: "#students", icon: "♧" },
    { label: t.profile, href: "#profile", icon: "◎" },
  ];

  const statItems = [
    { label: t.totalCourses, value: props.stats.totalCourses, icon: "▤", color: "blue", href: "#courses" },
    { label: t.published, value: props.stats.publishedCourses, icon: "✓", color: "teal", href: "#courses" },
    { label: t.lessons, value: props.stats.totalLessons, icon: "▣", color: "orange", href: "#course-management" },
    { label: t.studentsCount, value: props.stats.totalEnrollments, icon: "♧", color: "purple", href: "#students" },
    { label: t.upcoming, value: props.stats.upcomingSessions, icon: "◷", color: "blue", href: "#sessions" },
    { label: t.live, value: props.stats.liveSessions, icon: "●", color: "red", href: "#sessions" },
  ];

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="teacher-shell min-h-screen bg-[#FAFAFF] text-[#123534]"
    >
      <DeveloperArt />
      <aside className="teacher-sidebar">
        

        <Link href="/teacher" className="teacher-brand">
          <Logo />
          <span>
            <strong>EduHub</strong>
            <small>{t.workspace}</small>
          </span>
        </Link>

        

        

        <div className="side-profile">
          <span className="side-avatar">
            {props.profile.avatarUrl
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={props.profile.avatarUrl} alt="" />
              : props.name.trim().charAt(0)}
          </span>
          <strong>{props.name}</strong>
          <small dir="ltr">{props.email}</small>
        </div>

        <div className="teacher-nav-label">{t.menu}</div>
        <nav className="teacher-nav">
          {navItems.map((item) => {
            const sectionId = item.href.slice(1);
            const isActive = activeSection === sectionId;

            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();

                  pendingSectionRef.current = sectionId;
                  activateSection(sectionId);

                  const target = document.getElementById(sectionId);
                  target?.scrollIntoView({ behavior: "smooth", block: "start" });
                  window.history.replaceState(null, "", item.href);
                }}
                className={`teacher-nav-item ${isActive ? "active" : ""}`}
              >
                <span className="teacher-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {isActive && <span className="teacher-nav-indicator" />}
              </a>
            );
          })}
        </nav>

        <div className="teacher-sidebar-bottom">
          <div className="side-users">
            <p>{isArabic ? "أحدث الطلاب" : "Newest students"}</p>
            <div>
              {props.enrollments.slice(0, 4).map((e) => <span key={e.id} title={e.studentName}>{e.studentName.trim().charAt(0)}</span>)}
              {props.stats.totalEnrollments > 4 && <b>+{props.stats.totalEnrollments - 4}</b>}
            </div>
          </div>
          <form action={logoutAction}>
            <button className="teacher-logout" type="submit">
              <span>↪</span> {t.logout}
            </button>
          </form>
        </div>
      </aside>

      <section className="teacher-main">
        <header className="teacher-topbar">
          <div>
            <span className="teacher-topbar-caption">{t.workspace}</span>
            <div className="teacher-topbar-title">{t.dashboard}</div>
          </div>
<div className="top-actions">
            <Link href="/" className="top-pill">⌂ {isArabic ? "الرئيسية" : "Home"}</Link>
            <Link href="/messages" className="top-pill">{isArabic ? "الرسائل" : "Messages"}</Link>
            <Link href="/teacher/reviews" className="top-pill">{isArabic ? "التقييمات" : "Reviews"}</Link>
            <Link href="/notifications" aria-label={isArabic ? "الإشعارات" : "Notifications"} className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg text-[#123534] shadow-sm transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
              <span aria-hidden="true">🔔</span>
              {props.unreadNotificationsCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black leading-none text-white ring-2 ring-white">{props.unreadNotificationsCount > 99 ? "99+" : props.unreadNotificationsCount}</span>}
            </Link>
            <button
              type="button"
              onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
              className="top-pill"
              aria-label={t.switchLanguage}
            >
              {t.switchLanguage}
            </button>
            <div className="teacher-date">
              <span>◷</span>
              {formatDate(new Date().toISOString(), language)}
            </div>
            
          </div>
        </header>

        <div className="teacher-content">
          <section className="teacher-welcome teacher-enter" id="overview">
            <div className="teacher-welcome-copy">
              <span className="teacher-eyebrow">{t.overview}</span>
              <h1>{t.welcome} <span>{props.name}</span></h1>
              <p>{t.subtitle}</p>
              <div className="teacher-welcome-note role-visual-highlight">
                <span>✦</span> {t.greeting}
              </div>
            </div>
            <div className="teacher-welcome-art" aria-hidden="true">
              <div className="teacher-art-orbit orbit-one" />
              <div className="teacher-art-orbit orbit-two" />
              <div className="teacher-art-book">▤</div>
              <div className="teacher-art-star star-one">✦</div>
              <div className="teacher-art-star star-two">✧</div>
              <div className="teacher-art-dot dot-one" />
              <div className="teacher-art-dot dot-two" />
            </div>
          </section>

          <section className="kpi-grid">
            {statItems.map((item, index) => (
              <Link key={item.label} href={item.href} className={`kpi kpi-${index}`}>
                <span className="kpi-icon" aria-hidden="true">{item.icon}</span>
                <span className="kpi-text">
                  <span className="kpi-label">{item.label}</span>
                  <strong>{item.value.toLocaleString(language === "ar" ? "ar-EG" : "en-US")}</strong>
                </span>
              </Link>
            ))}
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="chart-card">
              <h3>{isArabic ? "الطلاب في كل كورس" : "Students per course"}</h3>
              {props.courses.length === 0 && <p>{isArabic ? "لسه مفيش كورسات" : "No courses yet"}</p>}
              <div className="bars" dir="ltr">
                {props.courses.slice(0, 6).map((course) => (
                  <div key={course.id} title={course.title}>
                    <b>{course.students}</b>
                    <span style={{ height: `${(course.students / Math.max(1, ...props.courses.map((c) => c.students))) * 8}rem` }} />
                    <small className="max-w-16 truncate">{course.title}</small>
                  </div>
                ))}
              </div>
            </div>
            <div className="chart-card">
              <h3>{isArabic ? "حالة الكورسات" : "Course status"}</h3>
              <div className="donut-row">
                <div className="donut" style={{ background: `conic-gradient(var(--c1) 0 ${(props.stats.publishedCourses / Math.max(1, props.stats.totalCourses)) * 100}%, var(--c2) 0)` }} />
                <ul>
                  <li><i style={{ background: "var(--c1)" }} />{t.published}: <b>{props.stats.publishedCourses}</b></li>
                  <li><i style={{ background: "var(--c2)" }} />{t.draft}: <b>{props.stats.totalCourses - props.stats.publishedCourses}</b></li>
                </ul>
              </div>
            </div>
          </div>

          <section className="teacher-quick-actions">
            <div>
              <span className="teacher-section-kicker">{t.quickActions}</span>
              <h2>{t.quickActions}</h2>
            </div>
            <div className="teacher-action-list">
              <a href="#course-management" className="teacher-action primary">
                <span>＋</span>{t.createCourse}
              </a>
              <a href="#course-management" className="teacher-action">
                <span>▤</span>{t.manageCourses}
              </a>
              <a href="#sessions" className="teacher-action">
                <span>◷</span>{t.manageSessions}
              </a>
            </div>
          </section>

          <section className="teacher-panel" id="courses">
            <div className="teacher-panel-heading">
              <div>
                <span className="teacher-section-kicker">{t.workspace}</span>
                <h2>{t.recentCourses}</h2>
              </div>
              <span className="teacher-count">{props.courses.length}</span>
            </div>

            {props.courses.length === 0 ? (
              <div className="teacher-empty">
                <span>▤</span>
                <strong>{t.noCourses}</strong>
              </div>
            ) : (
              <div className="teacher-course-list">
                {props.courses.map((course) => (
                  <Link key={course.id} href={`#course-management-${course.id}`} className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"><article className="teacher-course-row cursor-pointer transition hover:bg-slate-50">
                    <div className="teacher-course-subject">
                      <span>{course.subjectIcon}</span>
                    </div>
                    <div className="teacher-course-info">
                      <strong>{course.title}</strong>
                      <small>{isArabic ? course.subjectAr : course.subjectEn}</small>
                    </div>
                    <div className="teacher-course-meta">
                      <strong>{course.lessons}</strong>
                      <small>{t.lessonCount}</small>
                    </div>
                    <div className="teacher-course-meta hidden sm:block">
                      <strong>{course.students}</strong>
                      <small>{t.studentCount}</small>
                    </div>
                    <span className={`teacher-status ${course.isPublished ? "published" : "draft"}`}>
                      {course.isPublished ? t.active : t.draft}
                    </span>
                  </article></Link>
                ))}
              </div>
            )}
          </section>


          <section className="teacher-panel mt-5" id="course-management">
            <div className="teacher-panel-heading">
              <div>
                <span className="teacher-section-kicker">{t.workspace}</span>
                <h2>{t.courseManagement}</h2>
              </div>
            </div>

            <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800">
              {t.courseDraftNote}
            </p>

            {props.subjects.length === 0 ? (
              <div className="teacher-empty">
                <strong>{t.noSubjects}</strong>
              </div>
            ) : (
              <>
<details className="tcard">
<summary>{isArabic ? "➕ خطوة ١: كورس جديد" : "➕ Step 1: New course"}</summary>
                <form action={saveTeacherCourseAction} className="grid gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 md:grid-cols-2">
                  <h3 className="md:col-span-2 text-sm font-extrabold">{t.createFirstCourse}</h3>
                  <label className="tfield">
                    <span><i aria-hidden="true">📝</i> {isArabic ? "العنوان" : "Title"}</span>
                    <input name="title" required minLength={3} maxLength={120} placeholder={t.courseTitle} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" />
                  </label>
                  <label className="tfield">
                    <span><i aria-hidden="true">📚</i> {isArabic ? "المادة" : "Subject"}</span>
                    <select name="subjectId" required defaultValue="" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
                    <option value="" disabled>{t.chooseSubject}</option>
                    {props.subjects.map((subject) => <option key={subject.id} value={subject.id}>{isArabic ? subject.nameAr : subject.nameEn}</option>)}
                  </select>
                  </label>
                  <label className="tfield md:col-span-2">
                    <span><i aria-hidden="true">💬</i> {isArabic ? "وصف مختصر" : "Short description"}</span>
                    <textarea name="description" maxLength={3000} placeholder={t.courseDescription} className="min-h-20 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm md:col-span-2" />
                  </label>
                  <label className="tfield">
                    <span><i aria-hidden="true">🏫</i> {isArabic ? "المرحلة" : "Stage"}</span>
                    <select name="stage" defaultValue="SECONDARY" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
                    <option value="PREPARATORY">{t.preparatory}</option>
                    <option value="SECONDARY">{t.secondary}</option>
                  </select>
                  </label>
                  <label className="tfield">
                    <span><i aria-hidden="true">🎓</i> {isArabic ? "الصف" : "Grade"}</span>
                    <select name="grade" defaultValue="1" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
                    <option value="1">{t.grade} 1</option><option value="2">{t.grade} 2</option><option value="3">{t.grade} 3</option>
                  </select>
                  </label>
                  <label className="tfield">
                    <span><i aria-hidden="true">💰</i> {isArabic ? "السعر (0 = مجاني)" : "Price (0 = free)"}</span>
                    <input name="price" type="number" min="0" step="0.01" defaultValue="0" placeholder={t.coursePrice} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" />
                  </label>
                  <button type="submit" className="teacher-action primary justify-center">{t.saveCourse}</button>
                </form>
</details>

                <div className="mt-5 grid gap-4">
                  {props.courses.map((course) => (
                    <details id={`course-management-${course.id}`} key={course.id} className="tcard scroll-mt-24">
                      <summary className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="text-xl">{course.subjectIcon}</span>
                          <div className="min-w-0">
                            <strong className="block truncate text-sm">{course.title}</strong>
                            <small className="text-slate-500">{isArabic ? course.subjectAr : course.subjectEn} · {course.lessons} {t.lessonCount}</small>
                          </div>
                        </div>
                        <span className={`teacher-status ${course.isPublished ? "published" : "draft"}`}>{course.isPublished ? t.active : t.draft}</span>
                      </summary>

                      {course.isPublished && <p className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{t.publishedLocked}</p>}

                      <Link href={`/teacher/courses/${course.id}`} className="tbig">
                        {isArabic ? "📎 خطوة ٣: ارفع الملفات واعمل اختبار أو واجب ←" : "📎 Step 3: Files, quizzes and homework →"}
                      </Link>

                      <details>
                        <summary className="cursor-pointer rounded-lg bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700">{t.updateCourse}</summary>
                        <form action={saveTeacherCourseAction} className="mt-3 grid gap-3 md:grid-cols-2">
                          <input type="hidden" name="id" value={course.id} />
                          <label className="tfield">
                            <span><i aria-hidden="true">📝</i> {isArabic ? "العنوان" : "Title"}</span>
                            <input name="title" required minLength={3} maxLength={120} defaultValue={course.title} placeholder={t.courseTitle} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" />
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">📚</i> {isArabic ? "المادة" : "Subject"}</span>
                            <select name="subjectId" required defaultValue={course.subjectId} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm">
                            {props.subjects.map((subject) => <option key={subject.id} value={subject.id}>{isArabic ? subject.nameAr : subject.nameEn}</option>)}
                          </select>
                          </label>
                          <label className="tfield md:col-span-2">
                            <span><i aria-hidden="true">💬</i> {isArabic ? "وصف مختصر" : "Short description"}</span>
                            <textarea name="description" maxLength={3000} defaultValue={course.description} placeholder={t.courseDescription} className="min-h-20 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm md:col-span-2" />
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">🏫</i> {isArabic ? "المرحلة" : "Stage"}</span>
                            <select name="stage" defaultValue={course.stage} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm">
                            <option value="PREPARATORY">{t.preparatory}</option><option value="SECONDARY">{t.secondary}</option>
                          </select>
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">🎓</i> {isArabic ? "الصف" : "Grade"}</span>
                            <select name="grade" defaultValue={String(course.grade)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm">
                            <option value="1">{t.grade} 1</option><option value="2">{t.grade} 2</option><option value="3">{t.grade} 3</option>
                          </select>
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">💰</i> {isArabic ? "السعر (0 = مجاني)" : "Price (0 = free)"}</span>
                            <input name="price" type="number" min="0" step="0.01" defaultValue={course.price} placeholder={t.coursePrice} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" />
                          </label>
                          <button type="submit" className="teacher-action primary justify-center">{t.updateCourse}</button>
                        </form>
                        <form action={deleteTeacherCourseAction} className="mt-3" onSubmit={(event) => { if (!window.confirm(t.deleteConfirm)) event.preventDefault(); }}>
                          <input type="hidden" name="id" value={course.id} />
                          <button type="submit" className="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50">{t.deleteCourse}</button>
                        </form>
                      </details>

                      <div className="mt-4 border-t border-slate-100 pt-4">
                        <h4 className="mb-3 text-xs font-extrabold">{t.lessonsManagement} ({course.lessonsList.length})</h4>
                        {course.lessonsList.length === 0 ? <p className="mb-3 text-xs text-slate-500">{t.noLessonsYet}</p> : (
                          <div className="mb-4 grid gap-3">
                            {course.lessonsList.map((lesson, index) => (
                              <details key={lesson.id} className="tcard">
<summary>✏️ {index + 1}. {lesson.title}</summary>
<div className="grid gap-2 md:grid-cols-2">
                                <form action={updateTeacherLessonAction} className="grid gap-2 md:col-span-2 md:grid-cols-2">
                                  <input type="hidden" name="courseId" value={course.id} />
                                  <input type="hidden" name="lessonId" value={lesson.id} />
                                  <label className="tfield">
                                    <span><i aria-hidden="true">📝</i> {isArabic ? "العنوان" : "Title"}</span>
                                    <input name="title" required minLength={2} maxLength={160} defaultValue={lesson.title} placeholder={t.lessonTitle} aria-label={t.lessonTitle} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" />
                                  </label>
                                  <label className="tfield">
                                    <span><i aria-hidden="true">▶️</i> {isArabic ? "لينك الفيديو" : "Video link"}</span>
                                    <input name="videoUrl" type="url" inputMode="url" defaultValue={lesson.videoUrl ?? ""} placeholder={t.videoLink} aria-label={t.videoLink} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" />
                                  </label>
                                  <label className="tfield">
                                    <span><i aria-hidden="true">⏱</i> {isArabic ? "المدة بالدقائق" : "Minutes"}</span>
                                    <input name="durationMinutes" type="number" min="1" max="1440" step="1" inputMode="numeric" defaultValue={lesson.durationSeconds === null ? "" : Math.round(lesson.durationSeconds / 60)} placeholder={t.duration} aria-label={t.duration} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" />
                                  </label>
                                  <button type="submit" className="w-fit rounded-lg bg-[#123534] px-3 py-2 text-xs font-bold text-white">{t.saveLesson}</button>
                                </form>
                                <form action={deleteTeacherLessonAction} className="md:col-span-2" onSubmit={(event) => { if (!window.confirm(t.lessonDeleteConfirm)) event.preventDefault(); }}>
                                  <input type="hidden" name="courseId" value={course.id} />
                                  <input type="hidden" name="lessonId" value={lesson.id} />
                                  <button type="submit" className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600">{t.deleteLesson}</button>
                                </form>
                              </div>
</details>
                            ))}
                          </div>
                        )}
<details className="tcard">
<summary>{isArabic ? "➕ خطوة ٢: أضف درس (عنوان + لينك فيديو)" : "➕ Step 2: Add a lesson"}</summary>
                        <form action={createTeacherLessonAction} className="grid gap-2 rounded-xl border border-dashed border-slate-300 p-3 md:grid-cols-2">
                          <input type="hidden" name="courseId" value={course.id} />
                          <label className="tfield">
                            <span><i aria-hidden="true">📝</i> {isArabic ? "العنوان" : "Title"}</span>
                            <input name="title" required minLength={2} maxLength={160} placeholder={t.lessonTitle} aria-label={t.lessonTitle} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">▶️</i> {isArabic ? "لينك الفيديو" : "Video link"}</span>
                            <input name="videoUrl" type="url" inputMode="url" placeholder={t.videoLink} aria-label={t.videoLink} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">⏱</i> {isArabic ? "المدة بالدقائق" : "Minutes"}</span>
                            <input name="durationMinutes" type="number" min="1" max="1440" step="1" inputMode="numeric" placeholder={t.duration} aria-label={t.duration} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs" />
                          </label>
                          <button type="submit" className="teacher-action primary justify-center">{t.addLesson}</button>
                          <p className="text-[11px] leading-5 text-slate-500 md:col-span-2">{t.videoLinkNote}</p>
                        </form>
</details>
                      </div>
                    </details>
                  ))}
                </div>
              </>
            )}
          </section>

          <div className="teacher-two-columns">
            <section className="teacher-panel" id="sessions">
              <div className="teacher-panel-heading">
                <div>
                  <span className="teacher-section-kicker">{t.workspace}</span>
                  <h2>{t.manageSessions}</h2>
                </div>
                <span className="teacher-count">{props.sessions.length}</span>
              </div>

              {props.courses.length === 0 ? (
                <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800">
                  {t.noCoursesForSession}
                </p>
              ) : (
<details className="tcard">
<summary>{isArabic ? "📅 حصة مباشرة جديدة" : "📅 New live session"}</summary>
                <form action={saveTeacherSessionAction} className="mb-5 grid gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 md:grid-cols-2">
                  <h3 className="md:col-span-2 text-sm font-extrabold">{t.createSession}</h3>
                  <label className="tfield">
                    <span><i aria-hidden="true">📝</i> {isArabic ? "العنوان" : "Title"}</span>
                    <input name="title" required minLength={1} maxLength={160} placeholder={t.sessionTitle} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" />
                  </label>
                  <label className="tfield">
                    <span><i aria-hidden="true">📘</i> {isArabic ? "الكورس" : "Course"}</span>
                    <select name="courseId" required defaultValue="" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
                    <option value="" disabled>{t.chooseCourse}</option>
                    {props.courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
                  </select>
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-slate-600">
                    {t.sessionDate}
                    <label className="tfield">
                      <span><i aria-hidden="true">📅</i> {isArabic ? "ميعاد البداية" : "Starts at"}</span>
                      <input name="startsAt" type="datetime-local" required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal text-slate-900" />
                    </label>
                    <input type="hidden" name="timezoneOffset" value={String(new Date().getTimezoneOffset())} />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-slate-600">
                    {t.duration}
                    <label className="tfield">
                      <span><i aria-hidden="true">⏱</i> {isArabic ? "المدة بالدقائق" : "Minutes"}</span>
                      <input name="durationMinutes" type="number" min="1" max="1440" required defaultValue="60" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal text-slate-900" />
                    </label>
                  </label>
                  <label className="tfield">
                    <span><i aria-hidden="true">🔗</i> {isArabic ? "لينك الاجتماع" : "Meeting link"}</span>
                    <input name="meetingUrl" type="url" placeholder={t.meetingUrl} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" />
                  </label>
                  <label className="tfield">
                    <span><i aria-hidden="true">🎬</i> {isArabic ? "لينك التسجيل" : "Recording link"}</span>
                    <input name="recordingUrl" type="url" placeholder={t.recordingUrl} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" />
                  </label>
                  <button type="submit" className="teacher-action primary justify-center md:col-span-2">{t.saveSession}</button>
                </form>
</details>
              )}

              {props.sessions.length === 0 ? (
                <div className="teacher-empty compact">
                  <span>◷</span>
                  <strong>{t.noSessions}</strong>
                </div>
              ) : (
                <div className="grid gap-3">
                  {props.sessions.map((session) => (
                    <article key={session.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="teacher-list-icon session-icon">◷</span>
                          <div className="min-w-0">
                            <strong className="block"><Link href={`#course-management-${session.courseId}`} className="rounded-sm outline-none hover:text-secondary focus-visible:ring-2 focus-visible:ring-secondary">{session.title}</Link></strong>
                            <small className="block text-slate-500">{session.courseTitle}</small>
                            <small className="block text-slate-500">{formatDateTime(session.startsAt, language)} · {session.durationMinutes} min</small>
                            <span className="mt-2 inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700">
                              {session.status === "SCHEDULED" ? t.scheduled : session.status === "LIVE" ? t.liveStatus : session.status === "ENDED" ? t.ended : t.cancelled}
                            </span>
                          </div>
                        </div>
                        <form action={updateTeacherSessionStatusAction} className="flex flex-wrap items-center gap-2">
                          <input type="hidden" name="sessionId" value={session.id} />
                          <select name="status" defaultValue={session.status} aria-label={t.sessionStatus} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                            <option value="SCHEDULED">{t.scheduled}</option>
                            <option value="LIVE">{t.liveStatus}</option>
                            <option value="ENDED">{t.ended}</option>
                            <option value="CANCELLED">{t.cancelled}</option>
                          </select>
                          <button type="submit" className="rounded-lg bg-[#123534] px-3 py-2 text-xs font-bold text-white">{t.updateStatus}</button>
                        </form>
                      </div>

                      {(session.meetingUrl || session.recordingUrl) && (
                        <div className="mt-3 flex flex-wrap gap-3 text-xs">
                          {session.meetingUrl && <a href={session.meetingUrl} target="_blank" rel="noreferrer" className="font-semibold text-teal-800 underline">{t.meetingUrl}</a>}
                          {session.recordingUrl && <a href={session.recordingUrl} target="_blank" rel="noreferrer" className="font-semibold text-teal-800 underline">{t.recordingUrl}</a>}
                        </div>
                      )}

                      <details className="mt-4 border-t border-slate-100 pt-3">
                        <summary className="cursor-pointer text-xs font-bold text-slate-700">{t.editSession}</summary>
                        <form action={saveTeacherSessionAction} className="mt-3 grid gap-3 md:grid-cols-2">
                          <input type="hidden" name="id" value={session.id} />
                          <label className="tfield">
                            <span><i aria-hidden="true">📝</i> {isArabic ? "العنوان" : "Title"}</span>
                            <input name="title" required minLength={1} maxLength={160} defaultValue={session.title} placeholder={t.sessionTitle} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" />
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">📘</i> {isArabic ? "الكورس" : "Course"}</span>
                            <select name="courseId" required defaultValue={session.courseId} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm">
                            {props.courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
                          </select>
                          </label>
                          <label className="grid gap-1 text-xs font-semibold text-slate-600">
                            {t.sessionDate}
                            <label className="tfield">
                              <span><i aria-hidden="true">📅</i> {isArabic ? "ميعاد البداية" : "Starts at"}</span>
                              <input name="startsAt" type="datetime-local" required defaultValue={toDateTimeLocal(session.startsAt)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal text-slate-900" />
                            </label>
                            <input type="hidden" name="timezoneOffset" value={String(new Date().getTimezoneOffset())} />
                          </label>
                          <label className="grid gap-1 text-xs font-semibold text-slate-600">
                            {t.duration}
                            <label className="tfield">
                              <span><i aria-hidden="true">⏱</i> {isArabic ? "المدة بالدقائق" : "Minutes"}</span>
                              <input name="durationMinutes" type="number" min="1" max="1440" required defaultValue={session.durationMinutes} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal text-slate-900" />
                            </label>
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">🔗</i> {isArabic ? "لينك الاجتماع" : "Meeting link"}</span>
                            <input name="meetingUrl" type="url" defaultValue={session.meetingUrl ?? ""} placeholder={t.meetingUrl} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" />
                          </label>
                          <label className="tfield">
                            <span><i aria-hidden="true">🎬</i> {isArabic ? "لينك التسجيل" : "Recording link"}</span>
                            <input name="recordingUrl" type="url" defaultValue={session.recordingUrl ?? ""} placeholder={t.recordingUrl} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm" />
                          </label>
                          <button type="submit" className="teacher-action primary justify-center md:col-span-2">{t.saveSession}</button>
                        </form>
                        <form action={deleteTeacherSessionAction} className="mt-3" onSubmit={(event) => { if (!window.confirm(t.deleteSessionConfirm)) event.preventDefault(); }}>
                          <input type="hidden" name="sessionId" value={session.id} />
                          <button type="submit" className="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50">{t.deleteSession}</button>
                        </form>
                      </details>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="teacher-panel" id="students">
              <div className="teacher-panel-heading">
                <div>
                  <span className="teacher-section-kicker">{t.workspace}</span>
                  <h2>{t.recentStudents}</h2>
                </div>
                <span className="teacher-count">{props.enrollments.length}</span>
              </div>
              {props.enrollments.length === 0 ? (
                <div className="teacher-empty compact">
                  <span>♧</span>
                  <strong>{t.noStudents}</strong>
                </div>
              ) : (
                <div className="teacher-simple-list">
                  {props.enrollments.map((enrollment) => (
                    <article key={enrollment.id} className="teacher-simple-row">
                      <span className="teacher-student-avatar">
                        {enrollment.studentName.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <strong>{enrollment.studentName}</strong>
                        <small>{enrollment.courseTitle}</small>
                        <small>{formatDate(enrollment.enrolledAt, language)}</small>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="teacher-panel teacher-profile-panel" id="profile">
            <TeacherAvatarUpload avatarUrl={props.profile.avatarUrl} name={props.name} language={language} />
            <div className="flex-1 min-w-0">
              <span className="teacher-section-kicker">{t.profile}</span>
              <h2>{props.name}</h2>
              <p className="mb-4">{t.profileEditHint}</p>
              <form action={updateTeacherProfileAction} className="grid gap-3">
                <label className="grid gap-1 text-xs font-bold text-slate-600">
                  {t.profileBio}
                  <textarea
                    name="bio"
                    maxLength={1000}
                    rows={4}
                    defaultValue={props.profile.bio ?? ""}
                    placeholder={t.profileBioPlaceholder}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal text-slate-900"
                  />
                </label>
                <label className="grid gap-1 text-xs font-bold text-slate-600">
                  {t.profileQualification}
                  <input
                    name="qualification"
                    type="text"
                    maxLength={160}
                    defaultValue={props.profile.qualification ?? ""}
                    placeholder={t.noQualification}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal text-slate-900"
                  />
                </label>
                <label className="grid gap-1 text-xs font-bold text-slate-600">
                  {t.profileExperience}
                  <input
                    name="experienceYears"
                    type="number"
                    min="0"
                    max="60"
                    step="1"
                    defaultValue={props.profile.experienceYears ?? ""}
                    placeholder={t.experience}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal text-slate-900"
                  />
                </label>
                <button type="submit" className="teacher-action primary justify-center w-fit">
                  {t.saveProfile}
                </button>
              </form>
            </div>
          </section>

          <footer className="teacher-footer">
            © {new Date().getFullYear()} EduHub. {isArabic ? "جميع الحقوق محفوظة." : "All rights reserved."}
          </footer>
        </div>
      </section>
    </main>
  );
}
