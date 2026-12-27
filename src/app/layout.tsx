import { getCurrentUser } from "@/lib/auth/session";
import StudentNav from "@/components/shared/StudentNav";
import { Toaster } from "@/components/shared/Toast";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Cairo } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider, type Language } from "./language-provider";
import { ThemeProvider, type Theme } from "./theme-provider";
import { GlobalThemeToggle } from "@/components/shared/GlobalThemeToggle";
import { GlobalMessagesOverlay } from "@/components/shared/GlobalMessagesOverlay";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EduHub | منصتك التعليمية",
    template: "%s | EduHub",
  },
  description:
    "منصة EduHub التعليمية للكورسات والمحاضرات المباشرة والجلسات الخاصة لطلاب الإعدادية والثانوية.",
  icons: {
    icon: [{ url: "/eduhub-icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "EduHub",
    statusBarStyle: "default",
  },
};

async function LanguageShell({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const language: Language =
    cookieStore.get("eduhub-language")?.value === "en" ? "en" : "ar";
  const initialTheme: Theme = cookieStore.get("eduhub-theme")?.value === "dark" ? "dark" : "light";

  // The bar is a convenience: a database hiccup must not take the whole layout down
  const user = await getCurrentUser().catch(() => null);

  return (
    <ThemeProvider initialTheme={initialTheme}>
      <LanguageProvider initialLanguage={language}>
        {children}
        <GlobalThemeToggle />
        <Toaster />
        {user?.role === "STUDENT" && <StudentNav />}
        <GlobalMessagesOverlay />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <LanguageShell>{children}</LanguageShell>
        </Suspense>
      </body>
    </html>
  );
}
