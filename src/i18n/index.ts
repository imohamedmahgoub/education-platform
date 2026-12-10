"use client";

import { useLanguage, type Language } from "@/app/language-provider";
import { translations } from "./translations";

export type TranslationNamespace = keyof typeof translations;

export function useTranslations<T extends TranslationNamespace>(
  namespace: T
): (typeof translations)[T][Language] {
  const { language } = useLanguage();

  return translations[namespace][language] as (typeof translations)[T][Language];
}

export { translations };
