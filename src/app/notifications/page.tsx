import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { NotificationCenter } from "./notification-center";

export const metadata = { title: "Notifications | EduHub" };
export const instant = false;

export default async function NotificationsPage() {
  const user = await requireAuth("/login?redirectTo=%2Fnotifications");
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id, type: { not: "MESSAGE" } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      type: true,
      titleAr: true,
      titleEn: true,
      bodyAr: true,
      bodyEn: true,
      link: true,
      readAt: true,
      createdAt: true,
    },
  });

  const unreadCount = notifications.filter((item) => !item.readAt).length;

  return (
    <main className="min-h-screen bg-[#F5F7FB] px-4 py-8 text-[#123534] sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm font-bold text-teal-800 hover:underline">EduHub</Link>
        <NotificationCenter
          notifications={notifications.map((item) => ({
            ...item,
            createdAt: item.createdAt.toISOString(),
            readAt: item.readAt?.toISOString() ?? null,
          }))}
          unreadCount={unreadCount}
        />
      </div>
    </main>
  );
}
