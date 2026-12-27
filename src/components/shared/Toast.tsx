"use client";

import { useEffect, useState } from "react";

const EVENT = "eduhub:toast";

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

export function Toaster() {
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    let timer = 0;
    const show = (event: Event) => {
      window.clearTimeout(timer);
      setMessage({ text: (event as CustomEvent<string>).detail, id: Date.now() });
      timer = window.setTimeout(() => setMessage(null), 3500);
    };
    window.addEventListener(EVENT, show);
    return () => {
      window.removeEventListener(EVENT, show);
      window.clearTimeout(timer);
    };
  }, []);

  // The live region stays mounted so screen readers announce new messages
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message && <p key={message.id} className="toast">✓ {message.text}</p>}
    </div>
  );
}
