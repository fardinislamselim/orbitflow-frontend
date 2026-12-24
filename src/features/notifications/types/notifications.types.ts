export interface NotificationItem {
  id: string;
  organizationId: string;
  userId: string;
  actorId?: string | null;
  type: string;
  title: string;
  message: string;
  entityType?: string | null;
  entityId?: string | null;
  /** Page the notification is about; null when there is nothing to open. */
  link?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  actor?: {
    id: string;
    name: string;
    avatar?: string | null;
  } | null;
}

export interface NotificationsListResponse {
  success: boolean;
  message: string;
  data: NotificationItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
    unreadCount?: number;
  };
}
