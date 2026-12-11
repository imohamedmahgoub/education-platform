import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/guards";
import SubjectsContent from "./subjects-content";

export const instant = false;

async function ResolvedSubjectsPage() {
  const user = await requireRole("STUDENT", "/", "/login?redirectTo=%2Fsubjects");

  const student = await prisma.user.findUnique({
    where: { id: user.id },
    select: { studentProfile: true },
  });

  if (!student?.studentProfile) {
    redirect("/");
  }

  const profile = student.studentProfile;
  const system = profile.system.toLowerCase() as
    | "general"
    | "baccalaureate";

  return (
    <SubjectsContent
      entries={await import("@/lib/curriculum").then((mod) => mod.getCurriculum())}
      initialStage={profile.stage.toLowerCase() as "preparatory" | "secondary"}
      initialGrade={String(profile.grade) as "1" | "2" | "3"}
      initialSecondarySystem={system}
      initialTrack={
        profile.track?.toLowerCase() ??
        (system === "baccalaureate" ? "medicine" : "science")
      }
    />
  );
}

function SubjectsLoading() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-12">
      <div className="mx-auto max-w-7xl animate-pulse space-y-6">
        <div className="h-10 w-64 rounded-xl bg-slate-200" />
        <div className="h-36 rounded-3xl bg-slate-200" />
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="h-40 rounded-2xl bg-slate-200" />
          <div className="h-40 rounded-2xl bg-slate-200" />
          <div className="h-40 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </main>
  );
}

export default function SubjectsPage() {
  return (
    <Suspense fallback={<SubjectsLoading />}>
      <ResolvedSubjectsPage />
    </Suspense>
  );
}
