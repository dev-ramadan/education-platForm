import Option from "../db/models/Option.js";
import Question from "../db/models/Question.js";
import Quiz from "../db/models/Quiz.js";
import { httpError } from "../utils/errorHandeler.js";
import { assertCourseOwner } from "../utils/ownership.js";

// ✅ أسئلة الامتحان مع اختياراتها (من غير تحديد الإجابة الصحيحة)
export const getQuestions = async (data) => {
  const { quizId } = data.params;

  return await Question.findAll({
    where: { quizId },
    attributes: ["id", "question", "quizId"],
    include: [{ model: Option, attributes: ["id", "option"] }],
  });
};

// ✅ إضافة سؤال — لازم تكون صاحب كورس الامتحان
export const addQuestion = async (data) => {
  const { question, quizId } = data.body;

  const quiz = await Quiz.findByPk(quizId);
  if (!quiz) {
    throw httpError(404, "الامتحان غير موجود");
  }

  await assertCourseOwner(quiz.courseId, data.user);

  return await Question.create({ question, quizId });
};
