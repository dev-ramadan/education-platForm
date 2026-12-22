import Quiz from "../db/models/Quiz.js";
import Question from "../db/models/Question.js";
import Course from "../db/models/Course.js";
import { httpError } from "../utils/errorHandeler.js";
import { assertCourseOwner } from "../utils/ownership.js";

// ✅ امتحانات الكورس (بيانات عامة)
export const getQuiz = async (data) => {
  const { courseId } = data.params;

  const course = await Course.findByPk(courseId);
  if (!course) {
    throw httpError(404, "الكورس غير موجود");
  }

  return await Quiz.findAll({
    where: { courseId },
    attributes: ["id", "title", "description", "duration", "courseId"],
  });
};

// ✅ امتحان واحد مع أسئلته (من غير الإجابات الصحيحة)
export const getSingleQuiz = async (data) => {
  const { id } = data.params;

  const quiz = await Quiz.findByPk(id, {
    attributes: ["id", "title", "description", "duration", "courseId"],
    include: [{ model: Question, attributes: ["id", "question"] }],
  });

  if (!quiz) {
    throw httpError(404, "الامتحان غير موجود");
  }

  return quiz;
};

// ✅ إضافة امتحان — لازم تكون صاحب الكورس
export const addQuiz = async (data) => {
  const { title, description, courseId, time } = data.body;

  await assertCourseOwner(courseId, data.user);

  const quiz = await Quiz.create({
    title,
    description: description || "",
    courseId,
    duration: time,
  });

  return quiz;
};
