import { Suspense } from "react";
import { requireRole } from "@/lib/auth/guards";
import { getRoleHomePath } from "@/lib/auth/redirect";
import { logoutAction } from "@/lib/auth/actions";
import { nextStudyChange } from "@/lib/study-profile";
import { prisma } from "@/lib/prisma";
import PageSkeleton from "@/components/shared/PageSkeleton";
import AccountContent from "./account-content";

export const metadata = { title: "حسابي" };
export const instant = false;

async function Account() {
  const user = await requireRole(["STUDENT", "TEACHER", "ADMIN"], "/", "/login?redirectTo=%2Faccount");
  const profile = user.role === "STUDENT"
    ? await prisma.studentProfile.findUnique({
        where: { userId: user.id },
        select: { stage: true, grade: true, system: true, track: true, studyChangedAt: true },
      })
    : null;

  return (
    <AccountContent
      name={user.name}
      contact={user.email ?? user.phone ?? ""}
      homeHref={getRoleHomePath(user)}
      /* Old records can hold "ALL", which the form has no option for */
      study={profile && { ...profile, system: profile.system === "BACCALAUREATE" ? "BACCALAUREATE" : "GENERAL" }}
      lockedUntil={nextStudyChange(profile?.studyChangedAt ?? null)?.toISOString() ?? null}
      onLogout={logoutAction}
    />
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Account />
    </Suspense>
  );
}
