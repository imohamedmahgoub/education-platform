"use client";

import type { ComponentProps } from "react";
import { useLanguage } from "@/app/language-provider";
import { toast } from "./Toast";

type Props = Omit<ComponentProps<"form">, "action"> & {
  action: (data: FormData) => Promise<unknown>;
  done: [arabic: string, english: string];
};

// A server-action form that confirms when the change is saved
export default function ToastForm({ action, done, ...props }: Props) {
  const { language } = useLanguage();

  return (
    <form
      {...props}
      action={async (data) => {
        await action(data);
        toast(done[language === "ar" ? 0 : 1]);
      }}
    />
  );
}
