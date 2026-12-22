import { useState, useEffect, useCallback } from "react";
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../api/notification.api";
import { useAuth } from "./useAuth";

/**
 * useNotifications — إشعارات المستخدم الحالي (جلب + تعليم كمقروء)
 * بتتحدث كل دقيقة، وبتتحدث فوراً لما اليوزر يفتح القائمة
 */
export default function useNotifications() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      const [list, count] = await Promise.all([
        fetchNotifications(token),
        fetchUnreadCount(token),
      ]);
      setItems(list);
      setUnread(count);
    } catch {
      // الإشعارات مش حرجة، مفيش داعي نزعج المستخدم
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;

    load();
    const timer = setInterval(load, 60 * 1000);
    return () => clearInterval(timer);
  }, [token, load]);

  const markRead = async (id) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)));
    setUnread((prev) => Math.max(0, prev - 1));

    try {
      await markNotificationRead(id, token);
    } catch {
      await load();
    }
  };

  const markAll = async () => {
    setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnread(0);

    try {
      await markAllNotificationsRead(token);
    } catch {
      await load();
    }
  };

  return { items, unread, loading, load, markRead, markAll };
}
