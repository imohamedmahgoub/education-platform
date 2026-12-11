import type { ReactNode } from "react";
import { requireAuth } from "@/lib/auth/guards";

export default async function CoursesLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAuth("/login?redirectTo=%2Fcourses");
  return children;
}
