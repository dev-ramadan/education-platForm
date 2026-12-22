import Result from "../db/models/Result.js";
import Quiz from "../db/models/Quiz.js";
import Question from "../db/models/Question.js";
import Option from "../db/models/Option.js";
import Course from "../db/models/Course.js";
import User from "../db/models/User.js";
import { httpError } from "../utils/errorHandeler.js";

// ✅ تصحيح الامتحان على السيرفر
// العميل يبعت اختياراته بس، والسيرفر هو اللي بيحسب الدرجة
export const submitResult = async (data) => {
  const { id: userId } = data.user;
  const { quizId, answers } = data.body;

  if (!Array.isArray(answers)) {
    throw httpError(400, "الإجابات مطلوبة");
  }

  const quiz = await Quiz.findByPk(quizId, {
    include: [
      {
        model: Question,
        attributes: ["id"],
        include: [{ model: Option, attributes: ["id", "correct_answer"] }],
      },
    ],
  });

  if (!quiz) {
    throw httpError(404, "الامتحان غير موجود");
  }

  const questions = quiz.Questions || [];
  if (questions.length === 0) {
    throw httpError(400, "هذا الامتحان لا يحتوي على أسئلة");
  }

  const chosen = new Map();
  for (const answer of answers) {
    chosen.set(Number(answer.questionId), Number(answer.optionId));
  }

  const details = questions.map((question) => {
    const correctOption = (question.Options || []).find((option) => option.correct_answer);
    const selectedOptionId = chosen.get(question.id) ?? null;

    return {
      questionId: question.id,
      selectedOptionId,
      correctOptionId: correctOption ? correctOption.id : null,
      isCorrect: !!correctOption && selectedOptionId === correctOption.id,
    };
  });

  const correctCount = details.filter((item) => item.isCorrect).length;
  const score = Math.round((correctCount / questions.length) * 100);

  // نتيجة واحدة لكل طالب في كل امتحان — بنحدّثها لو أعاد
  const [result] = await Result.findOrCreate({
    where: { userId, quizId },
    defaults: { userId, quizId, score },
  });

  if (result.score !== score) {
    result.score = score;
    await result.save();
  }

  return {
    score,
    correctCount,
    totalQuestions: questions.length,
    details,
  };
};

// ✅ نتائج الطالب نفسه
export const getMyResults = async (data) => {
  const { id } = data.user;

  return await Result.findAll({
    where: { userId: id },
    include: [
      {
        model: Quiz,
        attributes: ["id", "title", "duration"],
        include: [{ model: Course, attributes: ["id", "title"] }],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

// ✅ كل النتائج (أدمن أو معلم)
export const getAllResults = async (data) => {
  return await Result.findAll({
    include: [
      { model: User, attributes: ["id", "name", "email"] },
      {
        model: Quiz,
        attributes: ["id", "title", "duration"],
        include: [{ model: Course, attributes: ["id", "title"] }],
      },
    ],
    order: [["createdAt", "DESC"]],
    limit: 500,
  });
};
