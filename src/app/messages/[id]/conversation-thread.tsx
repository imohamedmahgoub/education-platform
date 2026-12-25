"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { replyToConversationAction } from "@/lib/auth/messaging-actions";

type Message = {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
};

type Props = {
  conversationId: string;
  currentUserId: string;
  messages: Message[];
};

export default function ConversationThread({ conversationId, currentUserId, messages }: Props) {
  const [items, setItems] = useState(messages);
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listEndRef = useRef<HTMLDivElement>(null);

  const refreshMessages = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(`/api/messages/${conversationId}`, {
        cache: "no-store",
        signal,
      });
      if (!response.ok) return;
      const data = (await response.json()) as { messages: Message[] };
      setItems(data.messages);
    } catch (requestError) {
      if (requestError instanceof Error && requestError.name !== "AbortError") {
        console.error("Unable to refresh conversation messages", requestError);
      }
    }
  }, [conversationId]);

  useEffect(() => {
    const controller = new AbortController();
    const initialRefreshId = window.setTimeout(() => {
      void refreshMessages(controller.signal);
    }, 0);
    const intervalId = window.setInterval(() => {
      void refreshMessages();
    }, 2500);

    return () => {
      controller.abort();
      window.clearTimeout(initialRefreshId);
      window.clearInterval(intervalId);
    };
  }, [refreshMessages]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [items]);

  async function send() {
    const value = content.trim();
    if (!value || busy) return;

    setBusy(true);
    setError("");
    const result = await replyToConversationAction({ conversationId, content: value });
    setBusy(false);

    if ("success" in result && result.success) {
      setContent("");
      await refreshMessages();
    } else {
      setError("Message could not be sent. Please try again.");
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="max-h-[60vh] min-h-64 space-y-3 overflow-y-auto">
        {items.map((message) => (
          <div key={message.id} className={`flex ${message.senderId === currentUserId ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${message.senderId === currentUserId ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-800"}`}>
              <p className="mb-1 text-xs font-bold opacity-70">{message.senderName}</p>
              <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
              <p className="mt-1 text-right text-[10px] opacity-60">{new Date(message.createdAt).toLocaleString()}</p>
            </div>
          </div>
        ))}
        <div ref={listEndRef} />
      </div>
      <div className="mt-5 border-t border-slate-100 pt-4">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={3000}
          rows={3}
          placeholder="Write a message..."
          className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-teal-400"
        />
        <div className="mt-3 flex items-center justify-between">
          <p role="alert" className="text-xs text-red-600">{error}</p>
          <button
            onClick={send}
            disabled={busy || !content.trim()}
            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {busy ? "Sending..." : "Send message"}
          </button>
        </div>
      </div>
    </section>
  );
}
