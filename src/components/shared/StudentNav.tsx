"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/app/language-provider";

const main = [
  { href: "/", icon: "⌂", ar: "الرئيسية", en: "Home" },
  { href: "/student#my-courses", icon: "▤", ar: "كورساتي", en: "My courses" },
  { href: "/live-sessions", icon: "◉", ar: "المباشر", en: "Live" },
  { href: "/student#account", icon: "◎", ar: "حسابي", en: "Account" },
];
const more = [
  { href: "/subjects", ar: "المواد الدراسية", en: "Subjects" },
  { href: "/courses", ar: "كل الكورسات", en: "All courses" },
  { href: "/teachers", ar: "المدرسين", en: "Teachers" },
  { href: "/messages", ar: "الرسائل", en: "Messages" },
  { href: "/notifications", ar: "الإشعارات", en: "Notifications" },
];
// Screens with their own controls along the bottom edge
const hidden = [/^\/learn\//, /^\/live-sessions\/./, /^\/messages\/./, /^\/login/, /^\/register/, /^\/reset-password/];

// Bottom bar for students on phones
export default function StudentNav() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  if (hidden.some((pattern) => pattern.test(pathname))) return null;

  return (
    <nav className="student-nav" dir={language === "ar" ? "rtl" : "ltr"} aria-label={language === "ar" ? "التنقل الرئيسي" : "Main navigation"}>
      {open && (
        <div className="student-nav-more">
          {more.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpenOn(null)}>{item[language]}</Link>
          ))}
        </div>
      )}
      {main.map((item) => (
        <Link key={item.href} href={item.href} onClick={() => setOpenOn(null)} aria-current={pathname === item.href ? "page" : undefined}>
          <span aria-hidden="true">{item.icon}</span>{item[language]}
        </Link>
      ))}
      <button type="button" aria-expanded={open} onClick={() => setOpenOn(open ? null : pathname)}>
        <span aria-hidden="true">☰</span>{language === "ar" ? "المزيد" : "More"}
      </button>
    </nav>
  );
}
