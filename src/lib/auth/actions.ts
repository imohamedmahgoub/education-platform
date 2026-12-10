"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseIdentifier } from "./identifier";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
  verifyPassword,
} from "./password";
import { createSession, destroySession } from "./session";

export type AuthState = {
  error?:
    | "name"
    | "identifier"
    | "password"
    | "stage"
    | "grade"
    | "taken"
    | "credentials";
  values?: { name?: string; identifier?: string };
};

let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("dummy-password"));

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

export async function registerAction(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const rawIdentifier = String(formData.get("identifier") ?? "");
  const password = String(formData.get("password") ?? "");
  const stage = formData.get("stage");
  const grade = Number(formData.get("grade"));
  const values = { name, identifier: rawIdentifier };

  if (name.length < 2 || name.length > 80) return { error: "name", values };

  const identifier = parseIdentifier(rawIdentifier);
  if (!identifier) return { error: "identifier", values };

  if (
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    return { error: "password", values };
  }

  if (stage !== "PREPARATORY" && stage !== "SECONDARY") {
    return { error: "stage", values };
  }
  if (![1, 2, 3].includes(grade)) return { error: "grade", values };

  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        passwordHash,
        role: "STUDENT",
        ...(identifier.kind === "email"
          ? { email: identifier.value }
          : { phone: identifier.value }),
        studentProfile: { create: { stage, grade } },
      },
      select: { id: true },
    });

    await createSession(user.id);
  } catch (error) {
    if (isUniqueViolation(error)) return { error: "taken", values };
    throw error;
  }

  redirect("/");
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const rawIdentifier = String(formData.get("identifier") ?? "");
  const password = String(formData.get("password") ?? "");
  const values = { identifier: rawIdentifier };

  const identifier = parseIdentifier(rawIdentifier);
  if (!identifier || !password || password.length > PASSWORD_MAX_LENGTH) {
    return { error: "credentials", values };
  }

  const user = await prisma.user.findUnique({
    where: identifier.kind === "email"
      ? { email: identifier.value }
      : { phone: identifier.value },
    select: { id: true, passwordHash: true },
  });

  // نفس الزمن تقريباً سواء الحساب موجود أو لا
  const valid = await verifyPassword(
    password,
    user?.passwordHash ?? (await getDummyHash())
  );

  if (!user || !valid) return { error: "credentials", values };

  await createSession(user.id);
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
