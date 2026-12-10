"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Language = "ar" | "en";

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

function getSavedLanguage(): Language {
  if (typeof window === "undefined") return "ar";

  const savedLanguage = localStorage.getItem("eduhub-language");

  return savedLanguage === "en" ? "en" : "ar";
}

export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [language, setLanguageState] = useState<Language>(getSavedLanguage);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

    setIsInitialized(true);
  }, [language]);

  const setLanguage = (nextLanguage: Language) => {
    localStorage.setItem("eduhub-language", nextLanguage);
    setLanguageState(nextLanguage);
  };

  if (!isInitialized) return null;

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }

  return context;
}
