import { apiFetch } from "./config";

// إحصائيات لوحة التحكم (أدمن / معلم)
export const fetchDashboardStats = async (token) => {
  const data = await apiFetch("/api/dashboard/stats", { token });
  return data.data;
};
