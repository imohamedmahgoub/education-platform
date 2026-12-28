"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { useLanguage } from "@/app/language-provider";
import Logo from "@/components/shared/Logo";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { changePasswordAction, updateStudyProfileAction, type AccountState } from "@/lib/auth/account-actions";
import { tracksFor, type StudyProfile } from "@/lib/study-profile";

type Props = {
  name: string;
  contact: string;
  homeHref: string;
  study: StudyProfile | null;
  lockedUntil: string | null;
  onLogout: () => Promise<void>;
};

const card = "rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7";
const label = "block text-sm font-bold text-[#123534]";
const input = "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-[#123534] outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100";
const button = "rounded-xl bg-[#08736f] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#05504d] disabled:opacity-60";

export default function AccountContent({ name, contact, homeHref, study, lockedUntil, onLogout }: Props) {
  const { language } = useLanguage();
  const ar = language === "ar";
  const t = (a: string, e: string) => (ar ? a : e);

  return (
    <main dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-background pb-24">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-2xl items-center justify-between gap-3 px-4">
          <Link href={homeHref} className="flex items-center gap-2 text-xl font-black text-[#123534]">
            <Logo className="h-9 w-9" /> EduHub
          </Link>
          <div className="flex items-center gap-4">
            <Link href={homeHref} className="text-sm font-bold text-[#08736f]">{t("رجوع للوحة التحكم", "Back to dashboard")}</Link>
            <LanguageSwitcher compact />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <div>
          <h1 className="text-2xl font-black text-[#123534] sm:text-3xl">{t("حسابي", "My account")}</h1>
          <p className="mt-2 break-words text-sm text-slate-500">{name} {contact && <span dir="ltr">({contact})</span>}</p>
        </div>

        {study && <StudyForm study={study} lockedUntil={lockedUntil} t={t} />}
        <PasswordForm t={t} />

        <form action={onLogout}>
          <button type="submit" className="w-full rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-extrabold text-red-600 hover:bg-red-50">
            {t("تسجيل الخروج", "Log out")}
          </button>
        </form>
      </div>
    </main>
  );
}

type Translate = (ar: string, en: string) => string;

function Result({ state, success, t }: { state: AccountState; success: string; t: Translate }) {
  if (!state) return null;
  const messages = {
    current: t("كلمة السر الحالية غلط.", "The current password is wrong."),
    password: t("كلمة السر الجديدة لازم تكون من 8 لـ 128 حرف.", "The new password must be 8 to 128 characters."),
    confirm: t("كلمتين السر الجديدتين مش زي بعض.", "The new passwords do not match."),
    locked: t("محاولات كتير. جرّب تاني بعد ربع ساعة.", "Too many attempts. Try again in 15 minutes."),
    wait: t("غيّرت بياناتك قريب. التعديل متاح مرة كل 30 يوم.", "You changed these recently. One change is allowed every 30 days."),
    study: t("اختيارات الصف أو الشعبة مش مظبوطة.", "Check the grade and track."),
  };
  return state.error
    ? <p role="alert" className="text-sm font-bold text-red-600">{messages[state.error]}</p>
    : <p role="status" className="text-sm font-bold text-emerald-700">{success}</p>;
}

function PasswordForm({ t }: { t: Translate }) {
  const [state, action, pending] = useActionState(changePasswordAction, null);
  const fields = [
    ["current", t("كلمة السر الحالية", "Current password"), "current-password"],
    ["password", t("كلمة السر الجديدة", "New password"), "new-password"],
    ["confirm", t("اكتب الجديدة تاني", "Repeat the new password"), "new-password"],
  ];
  return (
    <form action={action} className={`${card} space-y-4`}>
      <h2 className="text-lg font-black text-[#123534]">{t("تغيير كلمة السر", "Change password")}</h2>
      {fields.map(([field, text, autoComplete]) => (
        <label key={field} className={label}>
          {text}
          <input type="password" name={field} required autoComplete={autoComplete} dir="ltr" className={input} />
        </label>
      ))}
      <Result state={state} t={t} success={t("اتغيّرت. الأجهزة التانية اتعمل لها خروج.", "Changed. Other devices were signed out.")} />
      <button type="submit" disabled={pending} className={button}>{t("غيّر كلمة السر", "Change password")}</button>
    </form>
  );
}

function StudyForm({ study, lockedUntil, t }: { study: StudyProfile; lockedUntil: string | null; t: Translate }) {
  const [state, action, pending] = useActionState(updateStudyProfileAction, null);
  const [stage, setStage] = useState<string>(study.stage);
  const [grade, setGrade] = useState(String(study.grade));
  const [system, setSystem] = useState<string>(study.system);
  const [track, setTrack] = useState<string>(study.track ?? "ALL");

  // Submitting by hand keeps the chosen values: a form `action` resets the selects afterwards
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const changed = stage !== study.stage || grade !== String(study.grade)
      || (stage === "SECONDARY" && (system !== study.system || (offered.length > 0 && shownTrack !== study.track)));
    if (changed && !window.confirm(t("مش هتقدر تغيّر بياناتك الدراسية تاني غير بعد 30 يوم. متأكد؟", "You will not be able to change these again for 30 days. Continue?"))) return;
    startTransition(() => action(data));
  }

  const secondary = stage === "SECONDARY";
  const trackNames: Record<string, string> = {
    SCIENCE: grade === "2" ? t("علمي", "Science") : t("علمي علوم", "Science"),
    MATH: t("علمي رياضة", "Mathematics"),
    LITERATURE: t("أدبي", "Literature"),
    MEDICINE: t("الطب وعلوم الحياة", "Medicine and life sciences"),
    ENGINEERING: t("الهندسة وعلوم الحاسب", "Engineering and computer science"),
    BUSINESS: t("الأعمال", "Business"),
    ARTS: t("الآداب والفنون", "Arts and humanities"),
  };
  const offered = tracksFor(stage, Number(grade), system);
  const tracks: string[][] = offered.length ? offered.map((value) => [value, trackNames[value]]) : [["ALL", t("عام", "Common")]];
  const shownTrack = tracks.some(([value]) => value === track) ? track : tracks[0][0];

  return (
    <form onSubmit={save} className={`${card} space-y-4`}>
      <h2 className="text-lg font-black text-[#123534]">{t("صفك الدراسي", "Your school year")}</h2>
      <p className="text-sm text-slate-500">{t("المواد والكورسات المعروضة بتتغير حسب اختيارك. الكورسات اللي مشترك فيها بتفضل معاك.", "Subjects and courses follow this choice. Courses you joined stay with you.")}</p>
      {lockedUntil ? (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">
          {t("تقدر تعدّل تاني يوم ", "You can change these again on ")}
          {new Date(lockedUntil).toLocaleDateString(t("ar-EG-u-nu-latn", "en-US"), { dateStyle: "long", timeZone: "Africa/Cairo" })}
        </p>
      ) : (
        <p className="text-sm font-bold text-amber-700">{t("تقدر تغيّرها مرة واحدة كل 30 يوم.", "You can change these once every 30 days.")}</p>
      )}
      <fieldset disabled={Boolean(lockedUntil)} className="grid gap-4 disabled:opacity-60 sm:grid-cols-2">
        <label className={label}>
          {t("المرحلة", "Stage")}
          <select name="stage" value={stage} onChange={(e) => setStage(e.target.value)} className={input}>
            <option value="PREPARATORY">{t("الإعدادية", "Preparatory")}</option>
            <option value="SECONDARY">{t("الثانوية", "Secondary")}</option>
          </select>
        </label>
        <label className={label}>
          {t("الصف", "Grade")}
          <select name="grade" value={grade} onChange={(e) => setGrade(e.target.value)} className={input}>
            <option value="1">{t("الأول", "First")}</option>
            <option value="2">{t("الثاني", "Second")}</option>
            <option value="3">{t("الثالث", "Third")}</option>
          </select>
        </label>
        {secondary && (
          <label className={label}>
            {t("نظام الدراسة", "System")}
            <select name="system" value={system} onChange={(e) => setSystem(e.target.value)} className={input}>
              <option value="GENERAL">{t("الثانوية العامة", "General")}</option>
              <option value="BACCALAUREATE">{t("البكالوريا", "Baccalaureate")}</option>
            </select>
          </label>
        )}
        {secondary && grade !== "1" ? (
          <label className={label}>
            {t("الشعبة أو المسار", "Track")}
            <select name="track" value={shownTrack} onChange={(e) => setTrack(e.target.value)} className={input}>
              {tracks.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
        ) : (
          <input type="hidden" name="track" value={secondary ? "ALL" : ""} />
        )}
      </fieldset>
      <Result state={state} t={t} success={t("اتحفظ.", "Saved.")} />
      <button type="submit" disabled={pending || Boolean(lockedUntil)} className={button}>{t("احفظ", "Save")}</button>
    </form>
  );
}
