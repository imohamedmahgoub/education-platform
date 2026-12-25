"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export async function markNotificationReadAction(data: FormData) {
  const user = await requireAuth("/login?redirectTo=%2Fnotifications");
  const id = String(data.get("id") ?? "").trim();

  if (!id) throw new Error("Notification ID is required.");

  await prisma.notification.updateMany({
    where: { id, userId: user.id, readAt: null, type: { not: "MESSAGE" } },
    data: { readAt: new Date() },
  });

  revalidatePath("/notifications");
  revalidatePath("/student");
  revalidatePath("/teacher");
}

export async function markAllNotificationsReadAction() {
  const user = await requireAuth("/login?redirectTo=%2Fnotifications");

  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null, type: { not: "MESSAGE" } },
    data: { readAt: new Date() },
  });

  revalidatePath("/notifications");
  revalidatePath("/student");
  revalidatePath("/teacher");
}
