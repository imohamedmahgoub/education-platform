"use client";

import { useActionState, useEffect, useRef, startTransition, type FormEvent, type ReactNode } from "react";
import { useLanguage } from "@/app/language-provider";
import type { FormState } from "@/lib/auth/assessment-actions";

type Props = {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  children: ReactNode;
  submit: string;
  confirm?: string;
  danger?: boolean;
  resetOnSuccess?: boolean;
  className?: string;
};

// Keeps what was typed when the server rejects it, and shows why
export default function ActionForm({ action, children, submit, confirm, danger, resetOnSuccess, className }: Props) {
  const { language } = useLanguage();
  const [state, dispatch, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirm && !window.confirm(confirm)) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  return (
    <form ref={ref} onSubmit={onSubmit} className={className ?? "grid gap-3"}>
      {children}
      {state.error && <p role="alert" className="text-sm font-bold text-red-600">{state.error[language]}</p>}
      <button
        type="submit"
        disabled={pending}
        className={danger
          ? "w-fit rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 disabled:opacity-60"
          : "w-fit rounded-xl bg-[#08736f] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60"}
      >
        {pending ? (language === "ar" ? "لحظة..." : "Please wait...") : submit}
      </button>
    </form>
  );
}
