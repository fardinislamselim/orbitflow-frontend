import type { Metadata } from "next";
import { NotificationsCenterView } from "@/features/notifications/components/NotificationsCenterView";

export const metadata: Metadata = {
  title: "Notifications | OrbitFlow",
  description: "View and manage your OrbitFlow notifications.",
};

export default function NotificationsPage() {
  return <NotificationsCenterView />;
}
