type U = { name: string; role: string; createdAt: string | Date; studentProfile?: { grade: number; stage: string } | null };

export function AdminCharts({ users, ar }: { users: U[]; ar: boolean }) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 5 + i, 1));
  const joined = months.map((m) => users.filter((u) => {
    const d = new Date(u.createdAt);
    return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth();
  }).length);
  const max = Math.max(1, ...joined);
  const share = [
    { label: ar ? "طلاب" : "Students", role: "STUDENT", color: "#3d5a54" },
    { label: ar ? "مدرسين" : "Teachers", role: "TEACHER", color: "#c99a2e" },
    { label: ar ? "إدارة" : "Admins", role: "ADMIN", color: "#2a9d99" },
  ].map((s) => ({ ...s, count: users.filter((u) => u.role === s.role).length }));
  const total = Math.max(1, users.length);
  let at = 0;
  const stops = share.map((s) => `${s.color} ${at}% ${(at += (s.count / total) * 100)}%`).join(", ");

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <div className="chart-card">
        <h3>{ar ? "التسجيلات في آخر 6 شهور" : "Sign-ups, last 6 months"}</h3>
        <p>{ar ? "من أحدث 300 حساب" : "From the latest 300 accounts"}</p>
        <div className="bars" dir="ltr">
          {months.map((m, i) => (
            <div key={i}>
              <b>{joined[i]}</b>
              <span style={{ height: `${(joined[i] / max) * 8}rem` }} />
              <small>{m.toLocaleDateString(ar ? "ar-EG" : "en-US", { month: "short" })}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="chart-card">
        <h3>{ar ? "توزيع الحسابات" : "Account share"}</h3>
        <p>{ar ? "من أحدث 300 حساب" : "From the latest 300 accounts"}</p>
        <div className="donut-row">
          <div className="donut" style={{ background: `conic-gradient(${stops})` }} />
          <ul>
            {share.map((s) => (
              <li key={s.role}><i style={{ background: s.color }} />{s.label}: <b>{s.count}</b></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// A developer typing on a laptop, drawn behind the admin page
export function DeveloperArt() {
  return (
    <svg className="dev-art" viewBox="0 0 420 340" aria-hidden="true">
      <path d="M40 300H400" stroke="#3d5a54" strokeWidth="10" strokeLinecap="round" />
      <path d="M70 300V190q0-20 22-20" stroke="#8aa39c" strokeWidth="16" fill="none" strokeLinecap="round" />
      <path d="M95 300L105 170q45-40 90 0l8 130Z" fill="#3d5a54" />
      <circle cx="152" cy="112" r="40" fill="#e3b08a" />
      <path d="M110 112q-4-60 50-55q45 2 35 45q-25-5-40-25q-10 25-45 35Z" fill="#2b2320" />
      <g fill="none" stroke="#1f2937" strokeWidth="3"><circle cx="163" cy="115" r="10" /><circle cx="187" cy="115" r="10" /></g>
      <path className="dev-arm" d="M140 205q20 70 120 72" stroke="#4f716a" strokeWidth="20" fill="none" strokeLinecap="round" />
      <path className="dev-arm dev-arm-2" d="M180 200q25 60 112 68" stroke="#3d5a54" strokeWidth="18" fill="none" strokeLinecap="round" />
      <circle className="dev-hand" cx="264" cy="278" r="10" fill="#e3b08a" />
      <circle className="dev-hand dev-arm-2" cx="296" cy="270" r="10" fill="#e3b08a" />
      <path d="M235 290h110l8 8H228Z" fill="#9ca3af" />
      <path d="M340 290L372 175q3-8 12-7l8 2q7 3 5 11l-34 111Z" fill="#cbd5e1" />
      <path d="M338 284L368 176" stroke="#1f2937" strokeWidth="7" />
      <g className="dev-code" strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M250 70h70" stroke="#c99a2e" /><path d="M270 95h100" stroke="#2a9d99" /><path d="M270 120h55" stroke="#3d5a54" /><path d="M250 145h90" stroke="#c99a2e" />
      </g>
    </svg>
  );
}
