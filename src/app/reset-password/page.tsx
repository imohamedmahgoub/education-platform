import type { Metadata } from "next";
import { PasswordResetForm } from "@/components/auth/PasswordResetForms";

export const metadata: Metadata = { title: "تعيين كلمة مرور جديدة" };

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const query = await searchParams;
  return <PasswordResetForm token={query.token ?? ""} />;
}
