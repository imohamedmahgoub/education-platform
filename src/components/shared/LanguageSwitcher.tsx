"use client";

import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/app/language-provider";

type LanguageSwitcherProps = {
  className?: string;
  variant?: "outline" | "ghost";
  compact?: boolean;
  onSwitch?: () => void;
};

export function LanguageSwitcher({
  className = "",
  variant = "outline",
  compact = false,
  onSwitch,
}: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();

  const handleSwitch = () => {
    setLanguage(language === "ar" ? "en" : "ar");
    onSwitch?.();
  };

  return (
    <Button
      variant={variant}
      className={className}
      onClick={handleSwitch}
      aria-label={language === "ar" ? "Switch to English" : "التغيير إلى العربية"}
    >
      {language === "ar" ? "EN" : compact ? "عربي" : "العربية"}
    </Button>
  );
}
