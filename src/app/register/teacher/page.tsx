import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth/session";
import { TeacherRegisterForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "تسجيل مدرس | EduHub",
};

export default async function TeacherRegisterPage() {
  if (await getCurrentUser()) redirect("/");

  const subjects = await prisma.subject.findMany({
    where: { curriculum: { some: { category: "MAIN" } } },
    select: {
      id: true,
      nameAr: true,
      nameEn: true,
    },
    orderBy: { nameAr: "asc" },
  });

  return <TeacherRegisterForm subjects={subjects} />;
}

export const instant = false;
