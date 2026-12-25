import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "طلبك قيد المراجعة | EduHub",
};

export default async function TeacherPendingPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "TEACHER") redirect("/");

  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: { applicationStatus: true },
  });

  if (!profile) redirect("/");

  if (profile.applicationStatus === "APPROVED") redirect("/teacher");

  if (profile.applicationStatus === "REJECTED") {
    return (
      <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
        <section className="w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-xl shadow-teal-950/5">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-red-600">
            !
          </div>
          <h1 className="mb-3 text-2xl font-black text-[#123534]">
            لم تتم الموافقة على طلبك
          </h1>
          <p className="mb-6 leading-8 text-slate-600">
            نأسف لإبلاغك بأنه لم تتم الموافقة على طلب انضمامك كمدرس حاليًا.
            يمكنك التواصل مع فريق EduHub لمعرفة المزيد.
          </p>
          <Link href="/" className="font-bold text-[#08736f]">
            العودة للرئيسية
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-xl shadow-teal-950/5">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-3xl">
          ⏳
        </div>
        <h1 className="mb-3 text-2xl font-black text-[#123534]">
          طلبك قيد المراجعة
        </h1>
        <p className="mb-6 leading-8 text-slate-600">
          أهلًا {user.name}، استلمنا طلب انضمامك كمدرس إلى EduHub.
          سيقوم فريق الإدارة بمراجعة بياناتك، وسيتم تفعيل صلاحيات التدريس بعد الموافقة.
        </p>
        <Link href="/" className="font-bold text-[#08736f]">
          العودة للرئيسية
        </Link>
      </section>
    </main>
  );
}

export const instant = false;
