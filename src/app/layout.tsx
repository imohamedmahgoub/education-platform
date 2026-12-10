import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { LanguageProvider, type Language } from "./language-provider";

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
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const language: Language =
    cookieStore.get("eduhub-language")?.value === "en" ? "en" : "ar";

  return (
    <html
      lang={language}
      dir={language === "ar" ? "rtl" : "ltr"}
      className={`${cairo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider initialLanguage={language}>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
