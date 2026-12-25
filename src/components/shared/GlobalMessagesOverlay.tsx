"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/app/language-provider";

type ConversationPreview = {
  id: string;
  courseTitle: string;
  otherName: string;
  lastMessage: string;
  updatedAt: string;
  unreadCount: number;
};

type MessagesSummary = {
  unreadCount: number;
  conversations: ConversationPreview[];
};

export function GlobalMessagesOverlay() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [summary, setSummary] = useState<MessagesSummary | null>(null);
  const [open, setOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/messages/summary", {
        cache: "no-store",
      });
      if (!response.ok) {
        setSummary(null);
        return;
      }
      setSummary((await response.json()) as MessagesSummary);
    } catch {
      // Keep the last successful summary when the network is temporarily unavailable.
    }
  }, []);

  useEffect(() => {
    const initialRefreshId = window.setTimeout(() => {
      void refresh();
    }, 0);
    const intervalId = window.setInterval(() => void refresh(), 4000);
    return () => {
      window.clearTimeout(initialRefreshId);
      window.clearInterval(intervalId);
    };
  }, [refresh]);

  if (!summary) return null;

  return (
    <div className="fixed bottom-5 end-5 z-[10000]" dir={ar ? "rtl" : "ltr"}>
      {open && (
        <section
          aria-label={ar ? "الرسائل" : "Messages"}
          className="mb-3 w-[min(23rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
            <div>
              <h2 className="font-black">{ar ? "الرسائل" : "Messages"}</h2>
              <p className="text-xs text-slate-500">
                {summary.unreadCount} {ar ? "رسالة غير مقروءة" : "unread messages"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={ar ? "إغلاق" : "Close"}
              className="rounded-lg px-2 py-1 text-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              ×
            </button>
          </header>

          <div className="max-h-[min(60vh,28rem)] overflow-y-auto">
            {summary.conversations.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                {ar ? "لسه مفيش محادثات." : "No conversations yet."}
              </p>
            ) : (
              summary.conversations.map((conversation) => (
                <Link
                  key={conversation.id}
                  href={`/messages/${conversation.id}`}
                  onClick={() => setOpen(false)}
                  className="block border-b border-slate-100 px-4 py-3 transition hover:bg-teal-50/70 dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-extrabold">{conversation.otherName}</span>
                    {conversation.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">
                        {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs font-semibold text-teal-700 dark:text-teal-400">
                    {conversation.courseTitle}
                  </p>
                  <p className="mt-1 truncate text-sm text-slate-500">
                    {conversation.lastMessage || (ar ? "ابدأ المحادثة" : "Start the conversation")}
                  </p>
                </Link>
              ))
            )}
          </div>

          <Link
            href="/messages"
            onClick={() => setOpen(false)}
            className="block bg-slate-50 px-4 py-3 text-center text-sm font-extrabold text-teal-800 transition hover:bg-teal-50 dark:bg-slate-950 dark:text-teal-300 dark:hover:bg-slate-800"
          >
            {ar ? "عرض كل الرسائل" : "View all messages"}
          </Link>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={ar ? "فتح الرسائل" : "Open messages"}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-teal-700 text-2xl text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-300"
      >
        ✉
        {summary.unreadCount > 0 && (
          <span className="absolute -end-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white ring-2 ring-white dark:ring-slate-900">
            {summary.unreadCount > 99 ? "99+" : summary.unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
