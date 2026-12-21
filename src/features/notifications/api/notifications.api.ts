import { apiClient } from "@/lib/api/client";
import type { ApiResponse } from "@/types/api";
import type {
  NotificationItem,
  NotificationsListResponse,
} from "../types/notifications.types";

export const notificationsApi = {
  listNotifications(params?: {
    isRead?: boolean;
    page?: number;
    limit?: number;
  }): Promise<NotificationsListResponse> {
    const query: Record<string, string | number> = {};
    if (typeof params?.isRead === "boolean") {
      query.isRead = String(params.isRead);
    }
    if (params?.page) query.page = params.page;
    if (params?.limit) query.limit = params.limit;

    return apiClient<NotificationsListResponse>("/notifications", {
      query,
    });
  },

  markAsRead(notificationId: string): Promise<ApiResponse<NotificationItem>> {
    return apiClient<ApiResponse<NotificationItem>>(
      `/notifications/${notificationId}/read`,
      { method: "PATCH" },
    );
  },

  markAllAsRead(): Promise<ApiResponse<{ count: number }>> {
    return apiClient<ApiResponse<{ count: number }>>("/notifications/read-all", {
      method: "PATCH",
    });
  },

  deleteNotification(notificationId: string): Promise<ApiResponse<null>> {
    return apiClient<ApiResponse<null>>(`/notifications/${notificationId}`, {
      method: "DELETE",
    });
  },
};
