import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Cairo } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider, type Language } from "./language-provider";
import { ThemeProvider, type Theme } from "./theme-provider";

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

async function LanguageShell({ children, initialTheme }: { children: ReactNode; initialTheme: Theme }) {
  const cookieStore = await cookies();
  const language: Language =
    cookieStore.get("eduhub-language")?.value === "en" ? "en" : "ar";

  return (
    <ThemeProvider initialTheme={initialTheme}>
      <LanguageProvider initialLanguage={language}>{children}</LanguageProvider>
    </ThemeProvider>
  );
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const initialTheme: Theme = cookieStore.get("eduhub-theme")?.value === "dark" ? "dark" : "light";

  return (
    <html lang="ar" dir="rtl" data-theme={initialTheme} className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <LanguageShell initialTheme={initialTheme}>{children}</LanguageShell>
        </Suspense>
      </body>
    </html>
  );
}
