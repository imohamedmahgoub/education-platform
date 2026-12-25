import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/AuthForms";
import { getCurrentUser } from "@/lib/auth/session";
import { getSafeRedirectTo } from "@/lib/auth/redirect";

export const metadata: Metadata = { title: "إنشاء حساب" };

type RegisterPageProps = {
  searchParams: Promise<{ redirectTo?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const query = await searchParams;
  const redirectTo = getSafeRedirectTo(query.redirectTo);

  if (await getCurrentUser()) redirect(redirectTo);

  return <RegisterForm redirectTo={redirectTo} />;
}

export const instant = false;
