/**
 * إعدادات الـ API
 * VITE_API_URL بيتحدد في ملف .env (محلي) أو في إعدادات Vercel
 */
export const BASE_URL = import.meta.env.VITE_API_URL || "";

/**
 * apiFetch — غلاف بسيط حوالين fetch
 * بيضيف التوكن، بيحوّل الرد لـ JSON، وبيرمي رسالة الخطأ اللي جاية من السيرفر
 */
export const apiFetch = async (path, { method = "GET", body, token } = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "حدث خطأ في الاتصال بالخادم");
  }

  return data;
};
