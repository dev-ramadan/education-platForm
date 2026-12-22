/**
 * Seed script — بيانات تجريبية للمنصة
 * التشغيل:  npm run seed
 *
 * بيعمل 3 حسابات (أدمن / معلم / طالب) + كورس تجريبي فيه دروس وامتحان،
 * وبيشترك الطالب في الكورس تلقائياً عشان أي حد يفتح الديمو يشوف كل حاجة.
 * السكريبت آمن إنك تشغله أكتر من مرة: بيستخدم findOrCreate.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { sequelize } from "../src/db/connection.js";
import "../src/db/models/relationship.js";
import User from "../src/db/models/User.js";
import Course from "../src/db/models/Course.js";
import Lesson from "../src/db/models/Lesson.js";
import Quiz from "../src/db/models/Quiz.js";
import Question from "../src/db/models/Question.js";
import Option from "../src/db/models/Option.js";
import Enrollment from "../src/db/models/Enrollment.js";

const PASSWORD = process.env.SEED_PASSWORD || "Demo@12345";

const DEMO_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

const users = [
  { name: "مدير المنصة", email: "admin@demo.com", role: "admin" },
  { name: "أ. محمود سعيد", email: "instructor@demo.com", role: "instructor" },
  { name: "طالب تجريبي", email: "student@demo.com", role: "student" },
];

const lessons = [
  { title: "مقدمة الكورس وإعداد بيئة العمل", video_url: DEMO_VIDEO },
  { title: "أول مكوّن React والـ JSX", video_url: DEMO_VIDEO },
  { title: "التعامل مع الـ State و useEffect", video_url: DEMO_VIDEO },
];

const questions = [
  {
    question: "إيه اللي بيميّز JSX عن HTML العادي؟",
    options: [
      { option: "بيسمح تكتب عناصر واجهة جوه جافاسكريبت", correct_answer: true },
      { option: "بيشتغل في المتصفح بس", correct_answer: false },
      { option: "مش بيدعم المتغيرات", correct_answer: false },
      { option: "لازم يكون في ملف خارجي", correct_answer: false },
    ],
  },
  {
    question: "إيه استخدام الـ useState؟",
    options: [
      { option: "تخزين بيانات ثابتة", correct_answer: false },
      { option: "تخزين حالة بتتغير وإعادة رسم المكوّن", correct_answer: true },
      { option: "عمل استعلامات للداتابيز", correct_answer: false },
      { option: "تنسيق الصفحة", correct_answer: false },
    ],
  },
  {
    question: "إمتى بنستخدم useEffect؟",
    options: [
      { option: "لتنفيذ كود جانبي بعد الرسم", correct_answer: true },
      { option: "لتعريف المتغيرات بس", correct_answer: false },
      { option: "لتغيير الـ CSS", correct_answer: false },
      { option: "مش بنستخدمه", correct_answer: false },
    ],
  },
];

const run = async () => {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });

  const hashedPassword = await bcrypt.hash(PASSWORD, 10);
  const created = {};

  for (const item of users) {
    const [user] = await User.findOrCreate({
      where: { email: item.email },
      defaults: { ...item, password: hashedPassword },
    });
    created[item.role] = user;
  }

  const [course] = await Course.findOrCreate({
    where: { title: "كورس تجريبي: أساسيات React" },
    defaults: {
      description:
        "كورس قصير بيشرح أساسيات React خطوة بخطوة: المكوّنات، الـ JSX، الحالة، والـ Hooks — مخصص لتجربة المنصة.",
      price: 250,
      instructorId: created.instructor.id,
    },
  });

  for (const lesson of lessons) {
    await Lesson.findOrCreate({
      where: { title: lesson.title, courseId: course.id },
      defaults: { ...lesson, courseId: course.id },
    });
  }

  const [quiz] = await Quiz.findOrCreate({
    where: { title: "امتحان أساسيات React", courseId: course.id },
    defaults: {
      title: "امتحان أساسيات React",
      description: "3 أسئلة اختيار من متعدد",
      duration: 10,
      courseId: course.id,
    },
  });

  for (const item of questions) {
    const [question] = await Question.findOrCreate({
      where: { question: item.question, quizId: quiz.id },
      defaults: { question: item.question, quizId: quiz.id },
    });

    const existingOptions = await Option.count({ where: { questionId: question.id } });
    if (existingOptions === 0) {
      await Option.bulkCreate(
        item.options.map((option) => ({ ...option, questionId: question.id }))
      );
    }
  }

  await Enrollment.findOrCreate({
    where: { userId: created.student.id, courseId: course.id },
    defaults: {
      userId: created.student.id,
      courseId: course.id,
      phone: "201000000000",
      status: "active",
    },
  });

  console.log("\n✅ البيانات التجريبية جاهزة");
  console.log("─────────────────────────────");
  users.forEach((user) => console.log(`${user.role.padEnd(10)} ${user.email}  /  ${PASSWORD}`));
  console.log(`الكورس: ${course.title} (id: ${course.id})`);
  console.log("─────────────────────────────\n");

  await sequelize.close();
};

run().catch(async (error) => {
  console.error("❌ Seed failed:", error.message);
  await sequelize.close().catch(() => {});
  process.exit(1);
});
