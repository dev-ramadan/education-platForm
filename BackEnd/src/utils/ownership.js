import Course from "../db/models/Course.js";
import { httpError } from "./errorHandeler.js";

// ✅ بيتأكد إن الكورس موجود وإن اللي بيعدل عليه هو صاحبه أو الأدمن
export const assertCourseOwner = async (courseId, user) => {
  const course = await Course.findByPk(courseId);

  if (!course) {
    throw httpError(404, "الكورس غير موجود");
  }

  if (user.role !== "admin" && course.instructorId !== user.id) {
    throw httpError(403, "هذا الكورس ليس لك");
  }

  return course;
};
