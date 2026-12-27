import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getCurriculum } from "@/lib/curriculum";
import HomeContent from "./home-content";

export const instant = false;

async function HomePageContent() {
  const user = await getCurrentUser();

  // Signed-in users have one home: their dashboard
  if (user?.role === "ADMIN") redirect("/admin");
  if (user?.role === "TEACHER" && user.teacherProfile?.applicationStatus === "APPROVED") redirect("/teacher");
  if (user?.role === "STUDENT") {
    const profile = await prisma.studentProfile.findUnique({ where: { userId: user.id }, select: { userId: true } });
    if (profile) redirect("/student");
  }

  const coreSubjects = Array.from(
    new Map(
      (await getCurriculum())
        .filter((item) => item.category === "main")
        .map((item) => [item.slug, item])
    ).values()
  );

  return (
    <HomeContent
      isAuthenticated={!!user}
      accountRole={user?.role ?? null}
      teacherApplicationStatus={user?.teacherProfile?.applicationStatus ?? null}
      subjects={coreSubjects.map(({ slug, ar, en, icon }) => ({ slug, ar, en, icon }))}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomePageContent />
    </Suspense>
  );
}
