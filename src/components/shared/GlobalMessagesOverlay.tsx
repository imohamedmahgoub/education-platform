"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/language-provider";
import { replyToConversationAction } from "@/lib/auth/messaging-actions";

type Preview = { id: string; courseTitle: string; otherName: string; lastMessage: string; unreadCount: number };
type Summary = { unreadCount: number; conversations: Preview[] };
type Message = { id: string; mine: boolean; content: string; createdAt: string; readAt: string | null };

const ChatIcon = () => (
  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.5 8.5 0 01-12.4 7.6L3 21l1.9-5.6A8.5 8.5 0 1121 11.5z" />
    <path d="M8 11.5h.01M12.5 11.5h.01M17 11.5h.01" strokeWidth="3" />
  </svg>
);

export function GlobalMessagesOverlay() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [summary, setSummary] = useState<Summary | null>(null);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const draft = activeId ? drafts[activeId] ?? "" : "";
  const dock = useRef<HTMLDivElement>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const signedIn = summary !== null;

  const refresh = useCallback(async () => {
    if (document.hidden) return;
    try {
      const response = await fetch("/api/messages/summary", { cache: "no-store" });
      setSummary(response.ok ? await response.json() : null);
    } catch {
      // keep the last summary while offline
    }
  }, []);

  const loadThread = useCallback(async (id: string) => {
    if (document.hidden) return;
    try {
      const response = await fetch(`/api/messages/${id}`, { cache: "no-store" });
      if (response.ok) setMessages((await response.json()).messages);
    } catch {
      // retried on the next tick
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(refresh, 0);
    const timer = window.setInterval(refresh, 15000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [refresh]);

  useEffect(() => {
    if (!open || !activeId) return;
    const first = window.setTimeout(() => loadThread(activeId), 0);
    const timer = window.setInterval(() => loadThread(activeId), 4000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [open, activeId, loadThread]);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [messages.length, open]);

  const show = useCallback((id: string | null) => {
    setMessages([]);
    setActiveId(id);
    setOpen(true);
    setFailed(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!dock.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  // "Messages" links open the chat on the current page
  useEffect(() => {
    if (!signedIn) return;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest?.('a[href^="/messages"]');
      if (!link || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      event.stopPropagation();
      const id = link.getAttribute("href")?.split("/")[2];
      if (id) show(id);
      else setOpen(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [signedIn, show]);

  if (!summary) return null;
  const active = summary.conversations.find((c) => c.id === activeId);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !activeId || sending) return;
    setSending(true);
    const result = await replyToConversationAction({ conversationId: activeId, content }).catch(() => null);
    setSending(false);
    setFailed(!result || "error" in result);
    if (result && !("error" in result)) {
      setDrafts((d) => ({ ...d, [activeId]: "" }));
      await loadThread(activeId);
    }
  }

  return (
    <div ref={dock} className="chat-dock" dir={ar ? "rtl" : "ltr"}>
      {open && (
        <section className="chat-window" aria-label={ar ? "الرسائل" : "Messages"}>
          <header>
            {activeId && (
              <button type="button" onClick={() => show(null)} aria-label={ar ? "رجوع" : "Back"}>{ar ? "→" : "←"}</button>
            )}
            <div>
              <strong>{activeId ? active?.otherName ?? "…" : ar ? "الرسائل" : "Messages"}</strong>
              <small>{active?.courseTitle}</small>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={ar ? "إغلاق" : "Close"}>×</button>
          </header>
          {activeId ? (
            <>
              <div className="chat-body">
                {messages.map((m) => (
                  <div key={m.id} className={m.mine ? "bubble mine" : "bubble"}>
                    <p dir="auto">{m.content}</p>
                    <small>
                      {new Date(m.createdAt).toLocaleTimeString(ar ? "ar-EG-u-nu-latn" : "en-US", { hour: "numeric", minute: "2-digit" })}
                      {m.mine && <span className={m.readAt ? "seen" : ""}>{m.readAt ? (ar ? " ✓✓ شوهدت" : " ✓✓ Seen") : (ar ? " ✓ اتبعتت" : " ✓ Sent")}</span>}
                    </small>
                  </div>
                ))}
                <div ref={end} />
              </div>
              {failed && <p role="alert" className="chat-error">{ar ? "الرسالة ما اتبعتتش، جرّب تاني." : "Not sent, try again."}</p>}
              <form onSubmit={send}>
                <input value={draft} onChange={(e) => activeId && setDrafts((d) => ({ ...d, [activeId]: e.target.value }))} maxLength={3000}
                  aria-label={ar ? "رسالتك" : "Your message"} placeholder={ar ? "اكتب رسالة..." : "Type a message..."} />
                <button type="submit" disabled={sending || !draft.trim()}>{ar ? "إرسال" : "Send"}</button>
              </form>
            </>
          ) : (
            <div className="chat-body">
              {summary.conversations.length === 0 && <p>{ar ? "لسه مفيش محادثات." : "No conversations yet."}</p>}
              {summary.conversations.map((c) => (
                <button key={c.id} type="button" className="chat-row" onClick={() => show(c.id)}>
                  <b aria-hidden="true">{c.otherName.trim().charAt(0)}</b>
                  <span><strong>{c.otherName}</strong><small>{c.lastMessage || c.courseTitle}</small></span>
                  {c.unreadCount > 0 && <em>{c.unreadCount}</em>}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
      <button type="button" className="chat-fab" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        aria-label={ar ? "الرسائل" : "Messages"}>
        <ChatIcon />
        {summary.unreadCount > 0 && <em>{summary.unreadCount > 99 ? "99+" : summary.unreadCount}</em>}
      </button>
    </div>
  );
}
