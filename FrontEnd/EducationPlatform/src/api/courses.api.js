import { apiFetch } from "./config";

export const fetchCourses = async () => {
  const data = await apiFetch("/api/course");
  return data.data || [];
};

// ملخص الكورس: بيانات + عناوين الدروس + بيانات الامتحانات (بدون فيديوهات)
export const fetchCourseById = async (id) => {
  const data = await apiFetch(`/api/course/${id}`);
  return data.data;
};

// محتوى الكورس الكامل: للمشتركين فقط
export const fetchCourseContent = async (id, token) => {
  const data = await apiFetch(`/api/course/${id}/content`, { token });
  return data.data;
};

export const createCourse = async (form, token) => {
  return await apiFetch("/api/course", { method: "POST", body: form, token });
};

export const deleteCourse = async (courseId, token) => {
  await apiFetch(`/api/course/${courseId}`, { method: "DELETE", token });
};

export const fetchLessons = async (courseId) => {
  const data = await apiFetch(`/api/lessons/${courseId}`);
  return data.data || [];
};

export const deleteLesson = async (lessonId, token) => {
  await apiFetch(`/api/lesson/${lessonId}`, { method: "DELETE", token });
};

export const fetchInstructor = async (instructorId) => {
  const data = await apiFetch(`/auth/instructor/${instructorId}`);
  return data.data;
};
