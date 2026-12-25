"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { startCourseConversationAction } from "@/lib/auth/messaging-actions";
export default function MessageTeacherButton({courseId,label}:{courseId:string;label:string}){
 const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 async function start(){setBusy(true);setError("");const result=await startCourseConversationAction(courseId);setBusy(false);if(result.conversationId)router.push(`/messages/${result.conversationId}`);else setError("Messaging is available to enrolled students only.");}
 return <div><button type="button" onClick={start} disabled={busy} className="w-full rounded-xl border border-indigo-200 px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50">{busy?"...":label}</button>{error&&<p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}</div>;
}
