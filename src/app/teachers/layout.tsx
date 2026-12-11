import type { ReactNode } from "react";
import { requireAuth } from "@/lib/auth/guards";

export default async function TeachersLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAuth("/login?redirectTo=%2Fteachers");
  return children;
}
