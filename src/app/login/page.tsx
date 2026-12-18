import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/AuthForms";
import { getCurrentUser } from "@/lib/auth/session";
import { getRoleHomePath, getSafeRedirectTo } from "@/lib/auth/redirect";

export const metadata: Metadata = { title: "تسجيل الدخول" };

type LoginPageProps = {
  searchParams: Promise<{ redirectTo?: string; passwordReset?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const query = await searchParams;
  const redirectTo = getSafeRedirectTo(query.redirectTo);

  const currentUser = await getCurrentUser();
  if (currentUser) redirect(getRoleHomePath(currentUser));

  return (
    <LoginForm
      redirectTo={redirectTo}
      passwordResetComplete={query.passwordReset === "success"}
    />
  );
}
