import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/guards";
import SubjectDetailsContent from "./subject-details-content";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

function SubjectDetailsLoading() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-10">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="mb-8 h-5 w-40 rounded bg-slate-200" />
        <div className="rounded-3xl bg-slate-200 p-10">
          <div className="h-10 max-w-md rounded bg-slate-300" />
          <div className="mt-5 h-4 max-w-lg rounded bg-slate-300" />
        </div>
      </div>
    </main>
  );
}

async function ResolvedSubjectDetails({ params }: PageProps) {
  const { id } = await params;
  const user = await requireRole(
    "STUDENT",
    "/",
    `/login?redirectTo=${encodeURIComponent(`/subjects/${id}`)}`,
  );

  const student = await prisma.user.findUnique({
    where: { id: user.id },
    select: { studentProfile: true },
  });

  if (!student?.studentProfile) redirect("/");

  const profile = student.studentProfile;

  const effectiveTrack =
    profile.track ??
    (profile.system === "BACCALAUREATE" ? "MEDICINE" : "SCIENCE");

  const subject = await prisma.subject.findUnique({
    where: { slug: id },
    include: {
      curriculum: {
        where: {
          stage: profile.stage,
          grade: profile.grade,
          AND: [
            {
              OR: [
                { system: "ALL" },
                { system: profile.system },
              ],
            },
            {
              OR: [
                { track: "ALL" },
                { track: effectiveTrack },
              ],
            },
          ],
        },
        select: { id: true },
        take: 1,
      },
      teachers: {
        where: {
          applicationStatus: "APPROVED",
          user: { isActive: true },
        },
        select: {
          id: true,
          bio: true,
          avatarUrl: true,
          user: {
            select: { name: true },
          },
        },
      },
      courses: {
        where: {
          isPublished: true,
          stage: profile.stage,
          grade: profile.grade,
          teacher: {
            applicationStatus: "APPROVED",
            user: { isActive: true },
          },
        },
        include: {
          teacher: {
            include: {
              user: {
                select: { name: true },
              },
            },
          },
          _count: {
            select: { lessons: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const isAvailableForStudent = Boolean(subject?.curriculum.length);

  return (
    <SubjectDetailsContent
      subject={
        subject
          ? {
              slug: subject.slug,
              ar: subject.nameAr,
              en: subject.nameEn,
              icon: subject.icon,
              descriptionAr: subject.descriptionAr,
              descriptionEn: subject.descriptionEn,
              isAvailableForStudent,
              teachers: isAvailableForStudent
                ? subject.teachers.map((teacher) => ({
                    id: teacher.id,
                    name: teacher.user.name,
                    bio: teacher.bio ?? "",
                    avatarUrl: teacher.avatarUrl,
                  }))
                : [],
              courses: isAvailableForStudent
                ? subject.courses.map((course) => ({
                    id: course.id,
                    title: course.title,
                    description: course.description ?? "",
                    price: course.price.toString(),
                    teacherName: course.teacher.user.name,
                    lessonCount: course._count.lessons,
                  }))
                : [],
            }
          : null
      }
      stage={profile.stage.toLowerCase()}
      grade={String(profile.grade)}
      system={profile.system.toLowerCase()}
    />
  );
}

export default function SubjectDetailsPage(props: PageProps) {
  return (
    <Suspense fallback={<SubjectDetailsLoading />}>
      <ResolvedSubjectDetails {...props} />
    </Suspense>
  );
}
