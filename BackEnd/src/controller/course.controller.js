import {
  addCourse,
  getCourses,
  getCourseSummary,
  getCourseContent,
  deleteCourse,
} from "../services/course.js";
import { getStudentCoursesStatus } from "../services/enrollment.js";
import { resMsg } from "../utils/globaleMessage.js";

export const getAll = async (req, res) => {
  const courses = await getCourses();
  resMsg(res, 200, "تم جلب الكورسات بنجاح", courses);
};

// بيانات الكورس العامة (بدون فيديوهات أو إجابات)
export const getSingel = async (req, res) => {
  const course = await getCourseSummary(req);
  resMsg(res, 200, "تم جلب الكورس بنجاح", course);
};

// محتوى الكورس الكامل (للمشتركين فقط)
export const getContent = async (req, res) => {
  const course = await getCourseContent(req);
  resMsg(res, 200, "تم جلب محتوى الكورس بنجاح", course);
};

export const add = async (req, res) => {
  const course = await addCourse(req);
  resMsg(res, 201, "تم إضافة الكورس بنجاح", course);
};

export const myCoursesStatus = async (req, res) => {
  const data = await getStudentCoursesStatus(req);
  resMsg(res, 200, "تم جلب حالة الكورسات", data);
};

export const deleteCourseHandler = async (req, res) => {
  await deleteCourse(req);
  resMsg(res, 200, "تم حذف الكورس بنجاح");
};
