"use server";

import { redirect } from "next/navigation";
import { clearFailures, isLocked, recordFailure } from "./login-throttle";
import { prisma } from "@/lib/prisma";
import { parseIdentifier } from "./identifier";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
  verifyPassword,
} from "./password";
import { createSession, destroySession } from "./session";
import { getRoleHomePath, getSafeRedirectTo } from "./redirect";

export type AuthState = {
  error?:
    | "name"
    | "identifier"
    | "email"
    | "phone"
    | "password"
    | "stage"
    | "grade"
    | "system"
    | "track"
    | "taken"
    | "locked"
    | "credentials";
  values?: {
    name?: string;
    identifier?: string;
    email?: string;
    phone?: string;
    stage?: string;
    grade?: string;
    system?: string;
    track?: string;
  };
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
  const rawEmail = String(formData.get("email") ?? "");
  const rawPhone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");
  const stage = String(formData.get("stage") ?? "");
  const gradeValue = String(formData.get("grade") ?? "");
  const grade = Number(gradeValue);
  const systemValue = String(formData.get("system") ?? "GENERAL");
  const trackValue = String(formData.get("track") ?? "");
  const values = {
    name,
    email: rawEmail,
    phone: rawPhone,
    stage,
    grade: gradeValue,
    system: systemValue,
    track: trackValue,
  };
  const redirectTo = getSafeRedirectTo(formData.get("redirectTo"));

  if (name.length < 2 || name.length > 80) return { error: "name", values };

  const emailIdentifier = parseIdentifier(rawEmail);
  const phoneIdentifier = parseIdentifier(rawPhone);
  if (!emailIdentifier || emailIdentifier.kind !== "email") return { error: "email", values };
  if (!phoneIdentifier || phoneIdentifier.kind !== "phone") return { error: "phone", values };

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

  type TrackValue =
    | "SCIENCE"
    | "MATH"
    | "LITERATURE"
    | "MEDICINE"
    | "ENGINEERING"
    | "BUSINESS"
    | "ARTS";

  let system: "GENERAL" | "BACCALAUREATE" = "GENERAL";
  let track: TrackValue | null = null;

  if (stage === "SECONDARY" && grade === 1) {
    if (systemValue !== "GENERAL" && systemValue !== "BACCALAUREATE") return { error: "system", values };
    if (trackValue !== "ALL") return { error: "track", values };
    system = systemValue;
  } else if (stage === "SECONDARY" && grade === 2) {
    if (systemValue !== "GENERAL" && systemValue !== "BACCALAUREATE") {
      return { error: "system", values };
    }

    system = systemValue;

    const allowedTracks: string[] =
      system === "GENERAL"
        ? ["SCIENCE", "MATH", "LITERATURE"]
        : ["MEDICINE", "ENGINEERING", "BUSINESS", "ARTS"];

    if (!allowedTracks.includes(trackValue)) {
      return { error: "track", values };
    }

    track = trackValue as TrackValue;
  } else if (stage === "SECONDARY" && grade === 3) {
    if (systemValue !== "GENERAL") return { error: "system", values };
    system = "GENERAL";
    const allowedTracks: string[] = ["SCIENCE", "MATH", "LITERATURE"];

    if (!allowedTracks.includes(trackValue)) {
      return { error: "track", values };
    }

    track = trackValue as TrackValue;
  }
  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        passwordHash,
        role: "STUDENT",
        email: emailIdentifier.value,
        phone: phoneIdentifier.value,
        studentProfile: { create: { stage, grade, system, track } },
      },
      select: { id: true },
    });

    await createSession(user.id);
  } catch (error) {
    if (isUniqueViolation(error)) return { error: "taken", values };
    throw error;
  }

  redirect(redirectTo);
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

  if (await isLocked(identifier.value)) return { error: "locked", values };

  const user = await prisma.user.findUnique({
    where: identifier.kind === "email"
      ? { email: identifier.value }
      : { phone: identifier.value },
    select: {
      id: true,
      passwordHash: true,
      role: true,
      isActive: true,
      teacherProfile: { select: { applicationStatus: true } },
    },
  });

  // نفس الزمن تقريباً سواء الحساب موجود أو لا
  const valid = await verifyPassword(
    password,
    user?.passwordHash ?? (await getDummyHash())
  );

  if (!user || !valid || !user.isActive) {
    await recordFailure(identifier.value);
    return { error: "credentials", values };
  }

  await clearFailures(identifier.value);
  await createSession(user.id);
  redirect(getRoleHomePath(user));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
