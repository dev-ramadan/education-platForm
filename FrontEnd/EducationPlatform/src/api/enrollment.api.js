import { apiFetch } from "./config";

// كل الطلبات (أدمن فقط)
export const fetchAllEnrollments = async (token) => {
  const data = await apiFetch("/api/enrollment/pending", { token });
  return data.data || [];
};

// حالة كل كورسات الطالب
export const fetchMyEnrollments = async (token) => {
  const data = await apiFetch("/api/enrollment/status", { token });
  return data.data || [];
};

// اشتراك الطالب النشط في كورس معين (فيه الدروس المكتملة)
export const fetchCourseEnrollment = async (courseId, token) => {
  const data = await apiFetch(`/api/enrollment/my-courses/${courseId}`, { token });
  return data.data || [];
};

export const createEnrollment = async ({ phone, courseId }, token) => {
  return await apiFetch("/api/enrollment", { method: "POST", body: { phone, courseId }, token });
};

export const approveEnrollment = async (id, token) => {
  await apiFetch(`/api/enrollment/approve/${id}`, { method: "PUT", token });
};

export const rejectEnrollment = async (id, token) => {
  await apiFetch(`/api/enrollment/reject/${id}`, { method: "PUT", token });
};

export const updateProgress = async ({ courseId, lessonId }, token) => {
  await apiFetch("/api/enrollment/progress", { method: "PUT", body: { courseId, lessonId }, token });
};
