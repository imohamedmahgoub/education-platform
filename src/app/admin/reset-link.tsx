"use client";

import { useActionState } from "react";
import { createResetLinkAction } from "@/lib/auth/reset-actions";

export default function ResetLink({ ar }: { ar: boolean }) {
  const [state, action, pending] = useActionState(createResetLinkAction, null);
  return (
    <details className="tcard">
      <summary>🔑 {ar ? "لينك تغيير كلمة السر (طالب أو مدرس)" : "Password reset link (student or teacher)"}</summary>
      <form action={action} className="flex flex-wrap gap-2 p-2">
        <input name="identifier" required dir="ltr" placeholder={ar ? "الإيميل أو الموبايل" : "Email or phone"} className="min-w-0 flex-1 rounded-xl border p-3" />
        <button type="submit" disabled={pending} className="rounded-xl bg-teal-700 px-4 py-3 font-black text-white">{ar ? "اعمل لينك" : "Create link"}</button>
      </form>
      {state && "error" in state && <p role="alert" className="p-2">{ar ? "مفيش حساب طالب أو مدرس بالبيانات دي." : "No student or teacher account found."}</p>}
      {state && "path" in state && (
        <div className="p-2">
          <p>{ar ? "اتأكد من هوية صاحب الحساب، وابعتله اللينك ده (صالح ساعة):" : "Verify the person, then send this link (valid 1 hour):"} <b>{state.name}</b></p>
          <input readOnly dir="ltr" value={`${window.location.origin}${state.path}`} onFocus={(e) => e.target.select()} className="w-full rounded-xl border p-3" />
        </div>
      )}
    </details>
  );
}
