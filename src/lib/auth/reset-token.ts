import { createHmac, timingSafeEqual } from "crypto";

// Signed with the current password hash: the link dies once the password changes.
const sign = (data: string, passwordHash: string) =>
  createHmac("sha256", passwordHash).update(data).digest("base64url");

export function createResetToken(userId: string, passwordHash: string) {
  const data = `${userId}.${Date.now() + 60 * 60_000}`;
  return `${data}.${sign(data, passwordHash)}`;
}

export function isValidResetToken(token: string, passwordHash: string) {
  const [userId, expires, signature = ""] = token.split(".");
  const expected = Buffer.from(sign(`${userId}.${expires}`, passwordHash));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected) && Number(expires) > Date.now();
}
