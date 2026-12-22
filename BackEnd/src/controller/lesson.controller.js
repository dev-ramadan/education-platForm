import {
  addLesson,
  getLessonsByCourse,
  updateLesson,
  deleteLesson,
} from "../services/lesson.js";
import { resMsg } from "../utils/globaleMessage.js";

export const getAll = async (req, res) => {
  const lessons = await getLessonsByCourse(req);
  resMsg(res, 200, "تم جلب الدروس بنجاح", lessons);
};

export const add = async (req, res) => {
  const lesson = await addLesson(req);
  resMsg(res, 201, "تم إضافة الدرس بنجاح", lesson);
};

export const update = async (req, res) => {
  const lesson = await updateLesson(req);
  resMsg(res, 200, "تم تعديل الدرس بنجاح", lesson);
};

export const deleteLessonHandler = async (req, res) => {
  await deleteLesson(req);
  resMsg(res, 200, "تم حذف الدرس بنجاح");
};
