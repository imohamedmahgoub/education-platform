import type { Metadata } from "next";
import { PasswordResetRequestForm } from "@/components/auth/PasswordResetForms";

export const metadata: Metadata = { title: "نسيت كلمة المرور" };

export default function ForgotPasswordPage() {
  return <PasswordResetRequestForm />;
}
