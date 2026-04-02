import { apiRequest } from "./http";

export type NotificationType = "seasonal" | "moderation" | "system";

export type NotificationItem = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type NotificationsResponse = {
  items: NotificationItem[];
  total: number;
};

export async function getNotifications(limit = 20): Promise<NotificationsResponse> {
  return await apiRequest<NotificationsResponse>(`/notifications?limit=${limit}`, {
    method: "GET",
    auth: true,
  });
}

export async function getUnreadNotificationsCount(): Promise<{ count: number }> {
  return await apiRequest<{ count: number }>("/notifications/unread-count", {
    method: "GET",
    auth: true,
  });
}

export async function markNotificationAsRead(id: string): Promise<{ success: boolean }> {
  return await apiRequest<{ success: boolean }>(`/notifications/${id}/read`, {
    method: "PATCH",
    auth: true,
  });
}
