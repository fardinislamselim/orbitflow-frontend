import type { NotificationItem } from "../types/notifications.types";

/** Page to open for a notification, or null when there is nothing to open. */
export function getNotificationHref(
  item: NotificationItem,
  isClient: boolean,
): string | null {
  if (!item.link) return null;
  // Clients work in the portal and have no access to the internal pages.
  return isClient ? "/portal" : item.link;
}
