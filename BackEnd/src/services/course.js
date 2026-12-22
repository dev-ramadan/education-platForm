import Course from "../db/models/Course.js";
import Lesson from "../db/models/Lesson.js";
import Quiz from "../db/models/Quiz.js";
import Question from "../db/models/Question.js";
import Option from "../db/models/Option.js";
import Enrollment from "../db/models/Enrollment.js";
import Result from "../db/models/Result.js";
import { sequelize } from "../db/connection.js";
import { httpError } from "../utils/errorHandeler.js";

// ✅ كل الكورسات (بيانات عامة)
export const getCourses = async () => {
  return await Course.findAll({
    attributes: ["id", "title", "description", "price", "instructorId", "createdAt"],
    order: [["createdAt", "DESC"]],
  });
};

// ✅ صفحة الكورس العامة: تفاصيل + عناوين الدروس + بيانات الامتحانات
// من غير روابط الفيديوهات ومن غير الإجابات الصحيحة
export const getCourseSummary = async (data) => {
  const { id } = data.params;

  const course = await Course.findByPk(id, {
    attributes: ["id", "title", "description", "price", "instructorId", "createdAt"],
    include: [
      { model: Lesson, attributes: ["id", "title"] },
      { model: Quiz, attributes: ["id", "title", "description", "duration"] },
    ],
  });

  if (!course) {
    throw httpError(404, "الكورس غير موجود");
  }

  return course;
};

// ✅ محتوى الكورس الكامل (فيديوهات + أسئلة)
// متاح للطالب المشترك (اشتراك نشط) أو صاحب الكورس أو الأدمن
export const getCourseContent = async (data) => {
  const { id: userId, role } = data.user;
  const { id } = data.params;

  const course = await Course.findByPk(id, {
    include: [
      { model: Lesson, attributes: ["id", "title", "video_url", "courseId"] },
      {
        model: Quiz,
        attributes: ["id", "title", "description", "duration"],
        include: [
          {
            model: Question,
            attributes: ["id", "question"],
            include: [{ model: Option, attributes: ["id", "option"] }],
          },
        ],
      },
    ],
  });

  if (!course) {
    throw httpError(404, "الكورس غير موجود");
  }

  const isOwner = course.instructorId === userId;

  if (role !== "admin" && !isOwner) {
    const enrollment = await Enrollment.findOne({
      where: { userId, courseId: id, status: "active" },
    });

    if (!enrollment) {
      throw httpError(403, "لازم اشتراك نشط لمشاهدة محتوى الكورس");
    }
  }

  return course;
};

// ✅ إضافة كورس (معلم أو أدمن)
export const addCourse = async (data) => {
  const { id, role } = data.user;

  const course = await Course.create({
    title: data.body.title,
    description: data.body.description,
    price: data.body.price,
    instructorId: id,
  });

  return course;
};

// ✅ حذف كورس مع كل اللي تابع له (في transaction واحدة)
export const deleteCourse = async (data) => {
  const { id: userId, role } = data.user;
  const { courseId } = data.params;

  const course = await Course.findByPk(courseId);

  if (!course) {
    throw httpError(404, "الكورس غير موجود");
  }

  if (role !== "admin" && course.instructorId !== userId) {
    throw httpError(403, "لا يمكنك حذف كورس ليس لك");
  }

  await sequelize.transaction(async (transaction) => {
    const quizzes = await Quiz.findAll({
      where: { courseId },
      attributes: ["id"],
      transaction,
    });
    const quizIds = quizzes.map((quiz) => quiz.id);

    const questions = await Question.findAll({
      where: { quizId: quizIds },
      attributes: ["id"],
      transaction,
    });
    const questionIds = questions.map((question) => question.id);

    await Option.destroy({ where: { questionId: questionIds }, transaction });
    await Question.destroy({ where: { id: questionIds }, transaction });
    await Result.destroy({ where: { quizId: quizIds }, transaction });
    await Quiz.destroy({ where: { id: quizIds }, transaction });
    await Lesson.destroy({ where: { courseId }, transaction });
    await Enrollment.destroy({ where: { courseId }, transaction });

    await course.destroy({ transaction });
  });

  return true;
};
