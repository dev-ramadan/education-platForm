import Option from "../db/models/Option.js";
import Question from "../db/models/Question.js";
import Quiz from "../db/models/Quiz.js";
import { httpError } from "../utils/errorHandeler.js";
import { assertCourseOwner } from "../utils/ownership.js";

// ✅ إضافة اختيارات لسؤال — لازم تكون صاحب كورس الامتحان
export const addOptions = async (data) => {
  const { questionId, options } = data.body;

  if (!Array.isArray(options) || options.length < 2) {
    throw httpError(400, "لازم اختيارين على الأقل");
  }

  const correctCount = options.filter((item) => item.correct_answer === true).length;
  if (correctCount !== 1) {
    throw httpError(400, "لازم تحدد إجابة صحيحة واحدة لكل سؤال");
  }

  const question = await Question.findByPk(questionId);
  if (!question) {
    throw httpError(404, "السؤال غير موجود");
  }

  const quiz = await Quiz.findByPk(question.quizId);
  await assertCourseOwner(quiz.courseId, data.user);

  const newOptions = options.map((item) => ({
    option: item.option,
    correct_answer: item.correct_answer === true,
    questionId,
  }));

  return await Option.bulkCreate(newOptions);
};
