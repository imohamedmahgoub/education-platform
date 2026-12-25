import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Messages | EduHub" };
export default async function MessagesPage() {
  const user = await requireAuth("/login?redirectTo=%2Fmessages");
  if (user.role === "ADMIN") redirect("/admin");
  if (user.role === "TEACHER" && user.teacherProfile?.applicationStatus !== "APPROVED") redirect("/teacher/pending");
  const conversations = await prisma.conversation.findMany({
    where: user.role === "STUDENT" ? { studentId: user.id } : { teacher: { userId: user.id } },
    orderBy: { updatedAt: "desc" },
    include: {
      course: { select: { title: true } },
      student: { select: { name: true } },
      teacher: { select: { user: { select: { name: true } } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { content: true, createdAt: true, senderId: true } },
    },
  });
  return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-3xl">
    <Link href={user.role==="TEACHER"?"/teacher":"/student"} className="text-sm font-bold text-teal-800">← Dashboard</Link>
    <h1 className="mt-5 text-3xl font-black">Messages</h1><p className="mt-2 text-sm text-slate-500">Conversations about your EduHub courses</p>
    <div className="mt-6 space-y-3">{conversations.length ? conversations.map(c=><Link key={c.id} href={`/messages/${c.id}`} className="block rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300">
      <div className="flex items-center justify-between gap-3"><strong>{c.course.title}</strong><span className="text-xs text-slate-400">{c.messages[0]?.createdAt.toLocaleDateString()}</span></div>
      <p className="mt-1 text-sm text-slate-500">{user.role==="STUDENT"?c.teacher.user.name:c.student.name}</p>
      <p className="mt-3 truncate text-sm text-slate-600">{c.messages[0]?.content ?? "No messages yet"}</p>
    </Link>) : <div className="rounded-2xl bg-white p-8 text-center text-slate-500">No conversations yet.</div>}</div>
  </div></main>;
}

export const instant = false;
