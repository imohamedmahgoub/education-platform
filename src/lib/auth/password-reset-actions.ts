"use server";

import { createHash, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseIdentifier } from "./identifier";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
} from "./password";
import { destroySession } from "./session";

const RESET_TOKEN_MINUTES = 30;
const MAX_RESET_REQUESTS_PER_HOUR = 3;

export type PasswordResetRequestState = {
  success?: boolean;
  deliveryConfigured?: boolean;
  error?: "email";
};

export type PasswordResetState = {
  success?: boolean;
  error?: "invalid" | "password" | "mismatch";
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getAppUrl() {
  const configuredUrl = process.env.APP_URL?.trim();
  if (configuredUrl) return configuredUrl.replace(/\/+$/, "");

  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;

  return "http://localhost:3000";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

async function sendPasswordResetEmail({
  email,
  name,
  resetUrl,
  language,
  idempotencyKey,
}: {
  email: string;
  name: string;
  resetUrl: string;
  language: "ar" | "en";
  idempotencyKey: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  // Email delivery stays disabled until the sender domain is configured.
  if (!apiKey || !from) return false;

  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);
  const isArabic = language === "ar";
  const subject = isArabic ? "إعادة تعيين كلمة مرور EduHub" : "Reset your EduHub password";
  const html = isArabic
    ? `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.8;color:#14213D"><h2>إعادة تعيين كلمة المرور</h2><p>أهلاً ${safeName}،</p><p>وصلنا طلب لإعادة تعيين كلمة مرور حسابك على EduHub.</p><p><a href="${safeUrl}" style="display:inline-block;background:#155EEF;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">تغيير كلمة المرور</a></p><p>الرابط صالح لمدة 30 دقيقة ويُستخدم مرة واحدة فقط.</p><p>لو ما طلبتش إعادة التعيين، تجاهل الرسالة دي.</p></div>`
    : `<div style="font-family:Arial,sans-serif;line-height:1.8;color:#14213D"><h2>Reset your password</h2><p>Hello ${safeName},</p><p>We received a request to reset your EduHub password.</p><p><a href="${safeUrl}" style="display:inline-block;background:#155EEF;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">Reset password</a></p><p>This link expires in 30 minutes and can only be used once.</p><p>If you did not request this, you can ignore this email.</p></div>`;
  const text = isArabic
    ? `أهلاً ${name}، لإعادة تعيين كلمة المرور افتح الرابط التالي خلال 30 دقيقة: ${resetUrl} إذا لم تطلب ذلك فتجاهل الرسالة.`
    : `Hello ${name}, reset your password within 30 minutes using this link: ${resetUrl}. If you did not request this, ignore this email.`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        html,
        text,
      }),
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
}

export async function requestPasswordResetAction(
  _previousState: PasswordResetRequestState,
  formData: FormData
): Promise<PasswordResetRequestState> {
  const rawEmail = String(formData.get("email") ?? "").trim();
  const language = formData.get("language") === "en" ? "en" : "ar";
  const parsedEmail = parseIdentifier(rawEmail);

  if (!parsedEmail || parsedEmail.kind !== "email") {
    return { error: "email" };
  }

  const deliveryConfigured = Boolean(
    process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL
  );
  const user = await prisma.user.findUnique({
    where: { email: parsedEmail.value },
    select: { id: true, name: true, email: true, phone: true, role: true },
  });

  // Keep the response identical for existing and unknown accounts.
  if (!user?.email) return { success: true, deliveryConfigured };

  const now = new Date();
  const recentRequests = await prisma.passwordResetRequest.count({
    where: {
      userId: user.id,
      createdAt: { gte: new Date(now.getTime() - 60 * 60 * 1000) },
    },
  });

  if (recentRequests >= MAX_RESET_REQUESTS_PER_HOUR) {
    return { success: true, deliveryConfigured };
  }

  await prisma.passwordResetRequest.create({
    data: { userId: user.id },
    select: { id: true },
  });

  // Requests are visible to admins even while outbound email is not configured.
  if (!deliveryConfigured) return { success: true, deliveryConfigured: false };

  // A new request invalidates any earlier active reset link.
  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: now },
  });

  const token = randomBytes(32).toString("base64url");
  const tokenRecord = await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(now.getTime() + RESET_TOKEN_MINUTES * 60 * 1000),
    },
    select: { id: true },
  });

  const resetUrl = new URL("/reset-password", getAppUrl());
  resetUrl.searchParams.set("token", token);

  const sent = await sendPasswordResetEmail({
    email: user.email,
    name: user.name,
    resetUrl: resetUrl.toString(),
    language,
    idempotencyKey: `password-reset/${tokenRecord.id}`,
  });

  if (!sent) {
    await prisma.passwordResetToken.update({
      where: { id: tokenRecord.id },
      data: { usedAt: new Date() },
    });
  }

  return { success: true, deliveryConfigured: true };
}

export async function resetPasswordAction(
  _previousState: PasswordResetState,
  formData: FormData
): Promise<PasswordResetState> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return { error: "invalid" };

  if (
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    return { error: "password" };
  }

  if (password !== confirmPassword) return { error: "mismatch" };

  const tokenHash = hashToken(token);
  const now = new Date();
  const resetRecord = await prisma.passwordResetToken.findFirst({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { gt: now },
    },
    select: { id: true, userId: true },
  });

  if (!resetRecord) return { error: "invalid" };

  const passwordHash = await hashPassword(password);
  const updated = await prisma.$transaction(async (transaction) => {
    const consumed = await transaction.passwordResetToken.updateMany({
      where: {
        id: resetRecord.id,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: { usedAt: new Date() },
    });

    if (consumed.count !== 1) return false;

    await transaction.user.update({
      where: { id: resetRecord.userId },
      data: { passwordHash },
    });

    // Revoke all existing sessions and outstanding reset links.
    await transaction.session.deleteMany({
      where: { userId: resetRecord.userId },
    });
    await transaction.passwordResetToken.deleteMany({
      where: { userId: resetRecord.userId, id: { not: resetRecord.id } },
    });

    return true;
  });

  if (!updated) return { error: "invalid" };

  await destroySession();
  redirect("/login?passwordReset=success");
}
