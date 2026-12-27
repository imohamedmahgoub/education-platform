import Link from "next/link";
import type { ReactNode } from "react";

const art = {
  courses: "M14 24q18-8 34 4 16-12 34-4v46q-18-6-34 6-16-12-34-6Z M48 28v48",
  sessions: "M16 26h50v42H16Z M66 40l18-10v34L66 54 M34 38l16 9-16 9Z",
  students: "M38 22a13 13 0 1 0 .1 0 M14 76q2-28 24-28t24 28 M66 30a10 10 0 1 0 .1 0 M64 52q18 2 20 22",
  search: "M42 16a26 26 0 1 0 .1 0 M62 62l20 20 M32 42h20",
  done: "M48 14a34 34 0 1 0 .1 0 M32 50l12 12 22-26",
};

// A small drawing, what is missing, and the next step
export default function EmptyState({ art: name, title, children, href, action }: {
  art: keyof typeof art;
  title: string;
  children?: ReactNode;
  href?: string;
  action?: string;
}) {
  return (
    <div className="empty-state">
      <svg viewBox="0 0 96 96" aria-hidden="true"><path d={art[name]} /></svg>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {href && action && (href.startsWith("#")
        ? <a className="empty-action" href={href}>{action}</a>
        : <Link className="empty-action" href={href}>{action}</Link>)}
    </div>
  );
}
