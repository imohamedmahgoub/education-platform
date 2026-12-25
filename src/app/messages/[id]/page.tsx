import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import ConversationThread from "./conversation-thread";

export default async function ConversationPage({params}:{params:Promise<{id:string}>}) {
  const user = await requireAuth("/login");
  if (user.role==="ADMIN") redirect("/admin");
  if (user.role==="TEACHER" && user.teacherProfile?.applicationStatus!=="APPROVED") redirect("/teacher/pending");
  const {id}=await params;
  const conversation=await prisma.conversation.findFirst({
    where:{id,OR:[{studentId:user.id},{teacher:{userId:user.id}}]},
    include:{course:{select:{title:true}},student:{select:{name:true}},teacher:{select:{user:{select:{name:true}}}},messages:{orderBy:{createdAt:"asc"},include:{sender:{select:{name:true}}}}},
  });
  if(!conversation) notFound();
  await prisma.message.updateMany({where:{conversationId:id,senderId:{not:user.id},readAt:null},data:{readAt:new Date()}});
  return <main className="min-h-screen bg-slate-50 px-4 py-8"><div className="mx-auto max-w-3xl">
    <Link href="/messages" className="text-sm font-bold text-teal-800">← All messages</Link>
    <h1 className="mt-4 text-2xl font-black">{conversation.course.title}</h1>
    <p className="mt-1 text-sm text-slate-500">Conversation with {user.role==="STUDENT"?conversation.teacher.user.name:conversation.student.name}</p>
    <ConversationThread conversationId={id} currentUserId={user.id} messages={conversation.messages.map(m=>({id:m.id,senderId:m.senderId,senderName:m.sender.name,content:m.content,createdAt:m.createdAt.toISOString()}))}/>
  </div></main>;
}

export const instant = false;
