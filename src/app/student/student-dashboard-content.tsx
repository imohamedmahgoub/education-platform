"use client";

import Link from "next/link";
import { useLanguage } from "@/app/language-provider";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Container } from "@/components/layout/Container";
import { Card } from "@/components/ui/Card";

type Course = {
  id: string;
  title: string;
  enrolledAt: string;
  description: string;
  subjectAr: string;
  subjectEn: string;
  subjectIcon: string;
  teacherName: string;
  price: string;
  lessonCount: number;
};

type UpcomingSession = {
  id: string;
  title: string;
  courseTitle: string;
  startsAt: string;
  durationMinutes: number;
  meetingUrl: string | null;
};

type Subject = {
  slug: string;
  ar: string;
  en: string;
  icon: string;
  category: "main" | "pass" | "activity";
};

type Props = {
  studentName: string;
  email: string;
  phone: string;
  joinedAt: string;
  totalLessons: number;
  upcomingSessions: UpcomingSession[];
  stage: string;
  grade: number;
  system: string;
  track: string | null;
  courses: Course[];
  subjects: Subject[];
  onLogout: () => Promise<void>;
};

const content = {
  ar: {
    home: "الرئيسية",
    courses: "الكورسات",
    subjects: "المواد الدراسية",
    logout: "تسجيل الخروج",
    greeting: "أهلاً بيك",
    subtitle: "دي مساحتك التعليمية، تابع كورساتك وموادك الدراسية من مكان واحد.",
    overview: "نظرة عامة",
    enrolledCourses: "كورساتي",
    enrolledDescription: "الكورسات المسجل فيها",
    subjectsCount: "المواد المقررة",
    lessonsCount: "إجمالي الدروس",
    sessionsCount: "الحصص القادمة",
    enrolledOn: "تاريخ الاشتراك",
    mainCount: "مواد أساسية",
    passCount: "مواد نجاح ورسوب",
    activityCount: "مواد الأنشطة",
    lessons: "درس",
    price: "السعر",
    joinedAt: "تاريخ إنشاء الحساب",
    upcomingSessions: "حصصك القادمة",
    upcomingDescription: "مواعيد الحصص المباشرة في الكورسات المسجل فيها.",
    noUpcomingSessions: "مفيش حصص مباشرة قادمة حاليًا.",
    joinSession: "انضم للحصة",
    academicInfo: "بياناتك الدراسية",
    stage: "المرحلة الدراسية",
    preparatory: "المرحلة الإعدادية",
    secondary: "المرحلة الثانوية",
    grade: "الصف الدراسي",
    first: "الأول",
    second: "الثاني",
    third: "الثالث",
    system: "نظام الدراسة",
    general: "الثانوية العامة",
    baccalaureate: "البكالوريا المصرية",
    track: "الشعبة / المسار",
    noTrack: "غير محدد",
    myCourses: "الكورسات المسجل فيها",
    myCoursesDescription: "كمل رحلتك التعليمية مع الكورسات اللي اشتركت فيها.",
    noCoursesTitle: "لسه مفيش كورسات عندك",
    noCoursesDescription: "اكتشف الكورسات المتاحة واختار اللي يناسب صفك واحتياجاتك.",
    exploreCourses: "اكتشف الكورسات",
    mySubjects: "موادك الدراسية",
    mySubjectsDescription: "المواد المقررة حسب بياناتك الدراسية.",
    noSubjects: "مفيش مواد متاحة للبيانات الدراسية دي حاليًا.",
    teacher: "المدرس",
    viewAll: "عرض الكل",
    main: "مادة أساسية",
    pass: "نجاح ورسوب",
    activity: "نشاط",
    account: "حساب الطالب",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    welcomeBack: "نورت EduHub",
  },
  en: {
    home: "Home",
    courses: "Courses",
    subjects: "Subjects",
    logout: "Log out",
    greeting: "Welcome",
    subtitle: "Your learning space. Keep your courses and school subjects in one place.",
    overview: "Overview",
    enrolledCourses: "My Courses",
    enrolledDescription: "Courses you are enrolled in",
    subjectsCount: "Curriculum Subjects",
    lessonsCount: "Total Lessons",
    sessionsCount: "Upcoming Sessions",
    enrolledOn: "Enrolled on",
    mainCount: "Main subjects",
    passCount: "Pass / Fail subjects",
    activityCount: "Activities",
    lessons: "lessons",
    price: "Price",
    joinedAt: "Account Created",
    upcomingSessions: "Upcoming Live Sessions",
    upcomingDescription: "Your scheduled live classes in enrolled courses.",
    noUpcomingSessions: "There are no upcoming live sessions.",
    joinSession: "Join Session",
    academicInfo: "Academic Information",
    stage: "Educational Stage",
    preparatory: "Preparatory Stage",
    secondary: "Secondary Stage",
    grade: "Grade",
    first: "First",
    second: "Second",
    third: "Third",
    system: "Education System",
    general: "General Secondary",
    baccalaureate: "Egyptian Baccalaureate",
    track: "Track",
    noTrack: "Not specified",
    myCourses: "My Enrolled Courses",
    myCoursesDescription: "Continue learning with the courses you have joined.",
    noCoursesTitle: "No courses yet",
    noCoursesDescription: "Explore available courses and find the ones that match your grade and needs.",
    exploreCourses: "Explore Courses",
    mySubjects: "Your School Subjects",
    mySubjectsDescription: "Subjects based on your academic information.",
    noSubjects: "No subjects are currently available for this academic profile.",
    teacher: "Teacher",
    viewAll: "View all",
    main: "Main subject",
    pass: "Pass / Fail",
    activity: "Activity",
    account: "Student Account",
    email: "Email",
    phone: "Phone",
    welcomeBack: "Welcome to EduHub",
  },
};

export default function StudentDashboardContent({
  studentName,
  email,
  phone,
  joinedAt,
  totalLessons,
  upcomingSessions,
  stage,
  grade,
  system,
  track,
  courses,
  subjects,
  onLogout,
}: Props) {
  const { language } = useLanguage();
  const t = content[language];
  const isArabic = language === "ar";

  const gradeLabels = [t.first, t.second, t.third];
  const stageLabel = stage === "preparatory" ? t.preparatory : t.secondary;
  const systemLabel =
    system === "baccalaureate" ? t.baccalaureate : t.general;

  const trackLabels: Record<string, string> = {
    science: isArabic ? "علمي علوم" : "Science",
    math: isArabic ? "علمي رياضة" : "Mathematics",
    literature: isArabic ? "أدبي" : "Literature",
    medicine: isArabic ? "الطب وعلوم الحياة" : "Medicine and Life Sciences",
    engineering: isArabic ? "الهندسة وعلوم الحاسب" : "Engineering and Computer Science",
    business: isArabic ? "الأعمال" : "Business",
    arts: isArabic ? "الآداب والفنون" : "Arts and Humanities",
  };

  const categoryLabels = {
    main: t.main,
    pass: t.pass,
    activity: t.activity,
  };

  return (
    <main className="min-h-screen bg-background pb-16">
      <header className="border-b border-border bg-white">
        <Container className="flex min-h-20 items-center justify-between gap-4">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-primary">
            Edu<span className="text-secondary">Hub</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-text-secondary md:flex">
            <Link href="/" className="transition hover:text-secondary">{t.home}</Link>
            <Link href="/subjects" className="transition hover:text-secondary">{t.subjects}</Link>
            <Link href="/courses" className="transition hover:text-secondary">{t.courses}</Link>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <form action={onLogout}>
              <button
                type="submit"
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-primary transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                {t.logout}
              </button>
            </form>
          </div>
        </Container>
      </header>

      <Container className="pt-8 sm:pt-12">
        <section className="dashboard-enter relative overflow-hidden rounded-3xl bg-primary px-6 py-9 text-white sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-secondary/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-0 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative">
            <p className="mb-3 text-sm font-bold text-cyan-200">{t.welcomeBack}</p>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
              {t.greeting}، {studentName}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
              {t.subtitle}
            </p>
          </div>
        </section>

        <section className="dashboard-enter dashboard-delay-1 mt-8">
          <h2 className="mb-4 text-xl font-extrabold text-primary">{t.overview}</h2>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
            <Card className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-2xl">
                📚
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">{t.enrolledCourses}</p>
                <p className="mt-1 text-3xl font-extrabold text-primary">{courses.length}</p>
                <p className="mt-1 text-xs text-text-secondary">{t.enrolledDescription}</p>
              </div>
            </Card>

            <Card className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-2xl">
                🎓
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">{t.academicInfo}</p>
                <p className="mt-1 text-lg font-extrabold text-primary">{stageLabel}</p>
                <p className="mt-1 text-xs text-text-secondary">
                  {t.grade}: {gradeLabels[grade - 1] ?? grade}
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-2xl">
                📖
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">{t.subjectsCount}</p>
                <p className="mt-1 text-3xl font-extrabold text-primary">{subjects.length}</p>
                <p className="mt-1 text-xs text-text-secondary">{t.mySubjects}</p>
              </div>
            </Card>

            <Card className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-2xl">
                📝
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">{t.lessonsCount}</p>
                <p className="mt-1 text-3xl font-extrabold text-primary">{totalLessons}</p>
                <p className="mt-1 text-xs text-text-secondary">{t.lessons}</p>
              </div>
            </Card>

            <Card className="flex items-center gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-2xl">
                🗓️
              </div>
              <div>
                <p className="text-sm font-semibold text-text-secondary">{t.sessionsCount}</p>
                <p className="mt-1 text-3xl font-extrabold text-primary">{upcomingSessions.length}</p>
                <p className="mt-1 text-xs text-text-secondary">{t.upcomingSessions}</p>
              </div>
            </Card>
          </div>
        </section>

        <section className="dashboard-enter dashboard-delay-2 mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-primary">{t.academicInfo}</h2>
              <p className="mt-1 text-sm text-text-secondary">{t.account}</p>
            </div>
          </div>

          <Card>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <InfoItem label={t.stage} value={stageLabel} />
              <InfoItem
                label={t.grade}
                value={`${gradeLabels[grade - 1] ?? grade}`}
              />
              {stage === "secondary" && (
                <>
                  <InfoItem label={t.system} value={systemLabel} />
                  <InfoItem
                    label={t.track}
                    value={track ? trackLabels[track] ?? track : t.noTrack}
                  />
                </>
              )}
              <InfoItem
                label={t.joinedAt}
                value={new Date(joinedAt).toLocaleDateString(
                  isArabic ? "ar-EG" : "en-US",
                  { year: "numeric", month: "long", day: "numeric" }
                )}
              />
              {email && <InfoItem label={t.email} value={email} />}
              {phone && <InfoItem label={t.phone} value={phone} />}
            </div>
          </Card>
        </section>

        <section className="dashboard-enter dashboard-delay-3 mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-primary">{t.myCourses}</h2>
              <p className="mt-1 text-sm text-text-secondary">{t.myCoursesDescription}</p>
            </div>
            <Link href="/courses" className="text-sm font-bold text-secondary hover:underline">
              {t.viewAll}
            </Link>
          </div>

          {courses.length === 0 ? (
            <Card className="py-10 text-center">
              <div className="mb-3 text-4xl">🎯</div>
              <h3 className="text-lg font-extrabold text-primary">{t.noCoursesTitle}</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-text-secondary">
                {t.noCoursesDescription}
              </p>
              <Link
                href="/courses"
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-secondary px-6 py-3 text-sm font-bold text-white transition hover:bg-[#008F8F]"
              >
                {t.exploreCourses}
              </Link>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {courses.map((course) => (
                <Card key={course.id} hover>
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-secondary text-2xl">
                      {course.subjectIcon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-secondary">
                        {isArabic ? course.subjectAr : course.subjectEn}
                      </p>
                      <h3 className="mt-1 font-extrabold leading-6 text-primary">
                        {course.title}
                      </h3>
                    </div>
                  </div>
                  {course.description && (
                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-text-secondary">
                      {course.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-text-secondary">
                    <span className="rounded-lg bg-surface-secondary px-3 py-2">
                      📚 {course.lessonCount} {t.lessons}
                    </span>
                    <span className="rounded-lg bg-surface-secondary px-3 py-2">
                      {t.price}: {course.price}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-text-secondary">
                    {t.enrolledOn}:{" "}
                    <span className="font-semibold text-primary">
                      {new Date(course.enrolledAt).toLocaleDateString(
                        isArabic ? "ar-EG" : "en-US",
                        { year: "numeric", month: "long", day: "numeric" }
                      )}
                    </span>
                  </p>
                  <div className="mt-5 border-t border-border pt-4 text-sm text-text-secondary">
                    {t.teacher}: <span className="font-bold text-primary">{course.teacherName}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-enter dashboard-delay-4 mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold text-primary">{t.upcomingSessions}</h2>
            <p className="mt-1 text-sm text-text-secondary">{t.upcomingDescription}</p>
          </div>

          {upcomingSessions.length === 0 ? (
            <Card className="py-8 text-center text-sm text-text-secondary">
              {t.noUpcomingSessions}
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {upcomingSessions.map((session) => (
                <Card key={session.id}>
                  <p className="text-xs font-bold text-secondary">{session.courseTitle}</p>
                  <h3 className="mt-2 font-extrabold text-primary">{session.title}</h3>
                  <p className="mt-3 text-sm text-text-secondary">
                    {new Date(session.startsAt).toLocaleString(
                      isArabic ? "ar-EG" : "en-US",
                      { dateStyle: "medium", timeStyle: "short" }
                    )}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">
                    {session.durationMinutes} {isArabic ? "دقيقة" : "minutes"}
                  </p>
                  {session.meetingUrl && (
                    <a
                      href={session.meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-secondary px-4 py-2 text-sm font-bold text-white transition hover:bg-[#008F8F]"
                    >
                      {t.joinSession}
                    </a>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-enter dashboard-delay-5 mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold text-primary">{t.mySubjects}</h2>
            <p className="mt-1 text-sm text-text-secondary">{t.mySubjectsDescription}</p>
          </div>

          {subjects.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-3">
              {([
                { key: "main", label: t.mainCount },
                { key: "pass", label: t.passCount },
                { key: "activity", label: t.activityCount },
              ] as const).map(({ key, label }) => (
                <div
                  key={key}
                  className="rounded-xl border border-border bg-white px-4 py-3"
                >
                  <p className="text-xs font-semibold text-text-secondary">{label}</p>
                  <p className="mt-1 text-xl font-extrabold text-primary">
                    {subjects.filter((subject) => subject.category === key).length}
                  </p>
                </div>
              ))}
            </div>
          )}

          {subjects.length === 0 ? (
            <Card className="py-8 text-center text-sm text-text-secondary">
              {t.noSubjects}
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {subjects.map((subject) => (
                <Link key={`${subject.slug}-${subject.category}`} href={`/subjects/${subject.slug}`}>
                  <Card hover className="h-full">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-secondary text-2xl">
                        {subject.icon}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-primary">
                          {isArabic ? subject.ar : subject.en}
                        </h3>
                        <p className="mt-1 text-xs text-text-secondary">
                          {categoryLabels[subject.category]}
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </Container>
    </main>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold text-text-secondary">{label}</p>
      <p className="mt-2 break-words text-sm font-bold text-primary">{value}</p>
    </div>
  );
}
