import { prisma } from "@/lib/prisma";

type NotificationInput = {
  userId: string;
  type: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  link?: string | null;
};

export async function createNotifications(notifications: NotificationInput[]) {
  const unique = new Map<string, NotificationInput>();

  for (const notification of notifications) {
    if (notification.userId) {
      unique.set(
        [notification.userId, notification.type, notification.titleEn, notification.link ?? ""].join(":"),
        notification,
      );
    }
  }

  if (!unique.size) return;

  await prisma.notification.createMany({
    data: [...unique.values()].map((notification) => ({
      ...notification,
      link: notification.link ?? null,
    })),
  });
}
