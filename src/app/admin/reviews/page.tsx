import Link from "next/link";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { setCourseReviewVisibilityAction } from "@/lib/auth/course-review-moderation-actions";
export default async function AdminReviewsPage(){
 await requireRole("ADMIN");
 const reviews=await prisma.courseReview.findMany({orderBy:{createdAt:"desc"},include:{student:{select:{name:true}},course:{select:{title:true,teacher:{select:{user:{select:{name:true}}}}}}}});
 return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-5xl"><Link href="/admin" className="text-sm font-bold text-teal-800">← Admin dashboard</Link><h1 className="mt-5 text-3xl font-black">Course review moderation</h1><div className="mt-6 space-y-3">{reviews.map(r=><article key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><strong>{r.course.title}</strong><span className="text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</span></div><p className="mt-1 text-sm text-slate-500">{r.student.name} · Teacher: {r.course.teacher.user.name}</p><p className="mt-3 whitespace-pre-wrap text-sm">{r.comment||"—"}</p><p className="mt-2 text-xs text-slate-400">{r.isVisible?"Visible to students":"Hidden from students"}</p><form action={setCourseReviewVisibilityAction.bind(null,r.id,!r.isVisible)} className="mt-3"><button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold">{r.isVisible?"Hide review":"Show review"}</button></form></article>)}</div></div></main>;
}

export const instant = false;
