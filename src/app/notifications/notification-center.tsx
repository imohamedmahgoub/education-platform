"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { useLanguage } from "@/app/language-provider";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/auth/notification-actions";

type NotificationItem = {
  id: string;
  type: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

export function NotificationCenter({
  notifications,
  unreadCount,
}: {
  notifications: NotificationItem[];
  unreadCount: number;
}) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const t = (arabic: string, english: string) => ar ? arabic : english;
  const router = useRouter();

  async function markRead(item: NotificationItem) {
    if (item.readAt) return;
    const data = new FormData();
    data.set("id", item.id);
    await markNotificationReadAction(data);
  }

  async function open(event: MouseEvent, item: NotificationItem) {
    if (!item.link || item.readAt) return;
    // Opening in a new tab keeps the browser's behaviour
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      void markRead(item);
      return;
    }
    event.preventDefault();
    try {
      await markRead(item);
    } finally {
      router.push(item.link);
    }
  }

  return (
    <section className="mt-6 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">EduHub</p>
          <h1 className="mt-2 text-2xl font-black">{t("الإشعارات", "Notifications")}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {unreadCount} {t("إشعار غير مقروء", "unread notifications")}
          </p>
        </div>
        {unreadCount > 0 && (
          <form action={markAllNotificationsReadAction}>
            <button className="rounded-xl bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100">
              {t("تحديد الكل كمقروء", "Mark all as read")}
            </button>
          </form>
        )}
      </header>

      {notifications.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <span className="text-4xl">🔔</span>
          <h2 className="mt-4 font-black">{t("مفيش إشعارات لحد دلوقتي", "You are all caught up")}</h2>
          <p className="mt-2 text-sm text-slate-500">{t("أي تحديث مهم يخص حسابك هيظهر هنا.", "Important updates about your account will appear here.")}</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {notifications.map((item) => {
            const title = ar ? item.titleAr : item.titleEn;
            const body = ar ? item.bodyAr : item.bodyEn;
            const content = (
              <div className="flex items-start gap-4">
                <span className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${item.readAt ? "bg-slate-100 text-slate-500" : "bg-teal-50 text-teal-800"}`}>
                  {item.type === "LIVE_SESSION" ? "◷" : item.type === "ENROLLMENT" ? "♧" : "✦"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-extrabold">{title}</h2>
                    {!item.readAt && <span className="h-2 w-2 rounded-full bg-teal-700" aria-label={t("جديد", "Unread")} />}
                  </div>
                  <p className="mt-1 text-sm leading-7 text-slate-600">{body}</p>
                  <time className="mt-2 block text-[11px] text-slate-400" dateTime={item.createdAt}>
                    {new Date(item.createdAt).toLocaleString(ar ? "ar-EG" : "en-US")}
                  </time>
                </div>
              </div>
            );

            return (
              <article key={item.id} className={`p-5 transition hover:bg-slate-50/70 sm:px-7 ${item.readAt ? "" : "bg-teal-50/30"}`}>
                {item.link ? (
                  <Link href={item.link} onClick={(event) => void open(event, item)} onAuxClick={() => void markRead(item)} className="block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-teal-500">
                    {content}
                  </Link>
                ) : (
                  <div onClick={() => void markRead(item)} className={item.readAt ? "" : "cursor-pointer"}>{content}</div>
                )}
                {!item.readAt && (
                  <form action={markNotificationReadAction} className="mt-3 ps-14">
                    <input type="hidden" name="id" value={item.id} />
                    <button className="text-xs font-bold text-teal-800 hover:underline">{t("تحديد كمقروء", "Mark as read")}</button>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
