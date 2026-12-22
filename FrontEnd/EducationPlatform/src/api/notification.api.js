import { apiFetch } from "./config";

// إشعارات المستخدم الحالي
export const fetchNotifications = async (token) => {
  const data = await apiFetch("/api/notification", { token });
  return data.data || [];
};

export const fetchUnreadCount = async (token) => {
  const data = await apiFetch("/api/notification/unread-count", { token });
  return data.data?.unread || 0;
};

export const markNotificationRead = async (id, token) => {
  await apiFetch(`/api/notification/${id}/read`, { method: "PUT", token });
};

export const markAllNotificationsRead = async (token) => {
  await apiFetch("/api/notification/read-all", { method: "PUT", token });
};
