"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { STUDY_CHANGE_DAYS, parseStudyProfile } from "@/lib/study-profile";
import { requireRole } from "./guards";
import { clearFailures, isLocked, recordFailure } from "./login-throttle";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, hashPassword, verifyPassword } from "./password";
import { createSession } from "./session";

export type AccountState = { ok?: true; error?: "current" | "password" | "confirm" | "locked" | "study" | "wait" } | null;

export async function changePasswordAction(_: AccountState, data: FormData): Promise<AccountState> {
  const user = await requireRole(["STUDENT", "TEACHER", "ADMIN"], "/", "/login?redirectTo=%2Faccount");
  const current = String(data.get("current") ?? "");
  const password = String(data.get("password") ?? "");
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) return { error: "password" };
  if (password !== String(data.get("confirm") ?? "")) return { error: "confirm" };

  // Same limit as the login form, so an open session cannot be used to guess the password
  const key = `password:${user.id}`;
  if (await isLocked(key)) return { error: "locked" };
  const stored = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!stored || current.length > PASSWORD_MAX_LENGTH || !(await verifyPassword(current, stored.passwordHash))) {
    await recordFailure(key);
    return { error: "current" };
  }
  await clearFailures(key);

  // Signs out every other device, then keeps this one signed in
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await createSession(user.id);
  return { ok: true };
}

export async function updateStudyProfileAction(_: AccountState, data: FormData): Promise<AccountState> {
  const user = await requireRole("STUDENT", "/", "/login?redirectTo=%2Faccount");
  const read = (key: string) => String(data.get(key) ?? "");
  const study = parseStudyProfile({ stage: read("stage"), grade: read("grade"), system: read("system"), track: read("track") });
  if ("error" in study) return { error: "study" };

  const current = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    select: { stage: true, grade: true, system: true, track: true },
  });
  if (!current) return { error: "study" };
  // Saving the same choices does not use up the monthly change
  const keys = ["stage", "grade", "system", "track"] as const;
  if (keys.every((key) => current[key] === study.data[key])) return { ok: true };

  // The date is part of the condition, so two requests sent together cannot both pass
  const now = new Date();
  const cutoff = new Date(now.getTime() - STUDY_CHANGE_DAYS * 24 * 60 * 60 * 1000);
  const { count } = await prisma.studentProfile.updateMany({
    where: { userId: user.id, OR: [{ studyChangedAt: null }, { studyChangedAt: { lte: cutoff } }] },
    data: { ...study.data, studyChangedAt: now },
  });
  if (!count) return { error: "wait" };
  revalidatePath("/student");
  revalidatePath("/courses");
  revalidatePath("/account");
  return { ok: true };
}
