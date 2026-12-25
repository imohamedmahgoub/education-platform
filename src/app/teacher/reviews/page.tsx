import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
export default async function TeacherReviewsPage(){
 const user=await requireRole("TEACHER","/");
 if(user.teacherProfile?.applicationStatus!=="APPROVED")redirect("/teacher/pending");
 const reviews=await prisma.courseReview.findMany({where:{isVisible:true,course:{teacher:{userId:user.id}}},orderBy:{createdAt:"desc"},include:{student:{select:{name:true}},course:{select:{title:true}}}});
 return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-4xl"><Link href="/teacher" className="text-sm font-bold text-teal-800">← Dashboard</Link><h1 className="mt-5 text-3xl font-black">Course reviews</h1><p className="mt-2 text-sm text-slate-500">Feedback from students enrolled in your courses.</p><div className="mt-6 space-y-3">{reviews.length?reviews.map(r=><article key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><strong>{r.course.title}</strong><span className="text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</span></div><p className="mt-2 text-sm text-slate-500">{r.student.name}</p>{r.comment&&<p className="mt-3 whitespace-pre-wrap text-sm leading-7">{r.comment}</p>}</article>):<p className="rounded-2xl bg-white p-8 text-center text-slate-500">No student reviews yet.</p>}</div></div></main>;
}

export const instant = false;
