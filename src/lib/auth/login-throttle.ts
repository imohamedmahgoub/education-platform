import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60_000;
const MAX_FAILURES = 5;

// A missing table or database hiccup must not block every login.
export async function isLocked(key: string) {
  try {
    const row = await prisma.loginThrottle.findUnique({ where: { key } });
    return !!row && row.until > new Date() && row.count >= MAX_FAILURES;
  } catch (error) {
    console.error("login throttle", error);
    return false;
  }
}

export async function recordFailure(key: string) {
  try {
    const until = new Date(Date.now() + WINDOW_MS);
    await prisma.loginThrottle.deleteMany({ where: { key, until: { lt: new Date() } } });
    await prisma.loginThrottle.upsert({
      where: { key },
      create: { key, count: 1, until },
      update: { count: { increment: 1 }, until },
    });
  } catch (error) {
    console.error("login throttle", error);
  }
}

export async function clearFailures(key: string) {
  await prisma.loginThrottle.deleteMany({ where: { key } }).catch(() => {});
}
