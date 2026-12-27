"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "./guards";
import { parseIdentifier } from "./identifier";
import { clearFailures } from "./login-throttle";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, hashPassword } from "./password";
import { createResetToken, isValidResetToken } from "./reset-token";

export async function createResetLinkAction(_: unknown, data: FormData) {
  await requireRole("ADMIN");
  const id = parseIdentifier(String(data.get("identifier") ?? ""));
  const user = id && (await prisma.user.findUnique({
    where: id.kind === "email" ? { email: id.value } : { phone: id.value },
    select: { id: true, name: true, role: true, passwordHash: true },
  }));
  if (!user || user.role === "ADMIN") return { error: true as const };
  return { name: user.name, path: `/reset-password?token=${createResetToken(user.id, user.passwordHash)}` };
}

export async function resetPasswordAction(_: unknown, data: FormData) {
  const token = String(data.get("token") ?? "");
  const password = String(data.get("password") ?? "");
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) return { error: "password" as const };
  if (password !== String(data.get("confirm") ?? "")) return { error: "confirm" as const };

  const user = await prisma.user.findUnique({
    where: { id: token.split(".")[0] },
    select: { id: true, role: true, email: true, phone: true, passwordHash: true },
  });
  if (!user || user.role === "ADMIN" || !isValidResetToken(token, user.passwordHash)) return { error: "link" as const };

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);
  for (const key of [user.email, user.phone]) if (key) await clearFailures(key);
  redirect("/login");
}
