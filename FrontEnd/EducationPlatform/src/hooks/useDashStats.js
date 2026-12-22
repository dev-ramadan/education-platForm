import { useState, useEffect, useCallback } from "react";
import { fetchDashboardStats } from "../api/dashboard.api";
import { useAuth } from "./useAuth";

/**
 * useDashStats — إحصائيات لوحة التحكم
 * كل الأرقام بتيجي من /api/dashboard/stats (أدمن أو معلم)
 */
export default function useDashStats() {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    students: 0,
    courses: 0,
    revenue: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const data = await fetchDashboardStats(token);

      setStats({
        students: data?.counts?.students || 0,
        courses: data?.counts?.courses || 0,
        revenue: data?.counts?.revenue || 0,
        pendingOrders: data?.counts?.pending || 0,
      });
      setError("");
    } catch (err) {
      setError(err.message || "تعذر تحميل الإحصائيات");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return { stats, loading, error };
}
