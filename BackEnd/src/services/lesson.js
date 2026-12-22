import Lesson from "../db/models/Lesson.js";
import Course from "../db/models/Course.js";
import { httpError } from "../utils/errorHandeler.js";
import { assertCourseOwner } from "../utils/ownership.js";

// ✅ دروس الكورس (عناوين بس — الفيديوهات في محتوى الكورس)
export const getLessonsByCourse = async (data) => {
  const { courseId } = data.params;

  return await Lesson.findAll({
    where: { courseId },
    attributes: ["id", "title", "courseId"],
    order: [["id", "ASC"]],
  });
};

// ✅ درس واحد
export const getLessonById = async (data) => {
  const { id } = data.params;

  const lesson = await Lesson.findByPk(id, {
    attributes: ["id", "title", "video_url", "courseId"],
  });

  if (!lesson) {
    throw httpError(404, "الدرس غير موجود");
  }

  return lesson;
};

// ✅ إضافة درس — لازم تكون صاحب الكورس
export const addLesson = async (data) => {
  const { title, video_url, courseId } = data.body;

  await assertCourseOwner(courseId, data.user);

  const lesson = await Lesson.create({
    title,
    video_url,
    courseId,
  });

  return lesson;
};

// ✅ تعديل درس
export const updateLesson = async (data) => {
  const { id } = data.params;

  const lesson = await Lesson.findByPk(id);

  if (!lesson) {
    throw httpError(404, "الدرس غير موجود");
  }

  await assertCourseOwner(lesson.courseId, data.user);

  await lesson.update({
    title: data.body.title ?? lesson.title,
    video_url: data.body.video_url ?? lesson.video_url,
  });

  return lesson;
};

// ✅ حذف درس
export const deleteLesson = async (data) => {
  const { id } = data.params;

  const lesson = await Lesson.findByPk(id);

  if (!lesson) {
    throw httpError(404, "الدرس غير موجود");
  }

  await assertCourseOwner(lesson.courseId, data.user);

  await lesson.destroy();
  return true;
};

// ✅ التأكد إن الكورس موجود
export const findCourseOrFail = async (courseId) => {
  const course = await Course.findByPk(courseId);
  if (!course) throw httpError(404, "الكورس غير موجود");
  return course;
};
