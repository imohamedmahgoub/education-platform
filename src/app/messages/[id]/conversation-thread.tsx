"use client";
import { useState } from "react";
import { replyToConversationAction } from "@/lib/auth/messaging-actions";
type Message={id:string;senderId:string;senderName:string;content:string;createdAt:string};
export default function ConversationThread({conversationId,currentUserId,messages}:{conversationId:string;currentUserId:string;messages:Message[]}) {
 const [items,setItems]=useState(messages); const [content,setContent]=useState(""); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 async function send(){if(!content.trim()||busy)return;setBusy(true);setError("");const value=content.trim();const result=await replyToConversationAction({conversationId,content:value});setBusy(false);if(result.success){setItems(old=>[...old,{id:`local-${Date.now()}`,senderId:currentUserId,senderName:"You",content:value,createdAt:new Date().toISOString()}]);setContent("");}else setError("Message could not be sent. Please try again.");}
 return <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
  <div className="max-h-[60vh] min-h-64 space-y-3 overflow-y-auto">{items.map(m=><div key={m.id} className={`flex ${m.senderId===currentUserId?"justify-end":"justify-start"}`}><div className={`max-w-[85%] rounded-2xl px-4 py-3 ${m.senderId===currentUserId?"bg-indigo-600 text-white":"bg-slate-100 text-slate-800"}`}><p className="mb-1 text-xs font-bold opacity-70">{m.senderName}</p><p className="whitespace-pre-wrap text-sm leading-6">{m.content}</p><p className="mt-1 text-right text-[10px] opacity-60">{new Date(m.createdAt).toLocaleString()}</p></div></div>)}</div>
  <div className="mt-5 border-t border-slate-100 pt-4"><textarea value={content} onChange={e=>setContent(e.target.value)} maxLength={3000} rows={3} placeholder="Write a message..." className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"/><div className="mt-3 flex items-center justify-between"><p role="alert" className="text-xs text-red-600">{error}</p><button onClick={send} disabled={busy||!content.trim()} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy?"Sending...":"Send message"}</button></div></div>
 </section>;
}
