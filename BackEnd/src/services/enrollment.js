import Course from "../db/models/Course.js";
import Enrollment from "../db/models/Enrollment.js";
import Lesson from "../db/models/Lesson.js";
import User from "../db/models/User.js";
import { httpError } from "../utils/errorHandeler.js";
import { formatPhone, sendWhatsApp } from "../utils/whatsapp.js";
import {
  notifyStaffAboutEnrollment,
  notifyStudentAboutEnrollment,
} from "./notification.js";

// 🧑‍🎓 1. الطالب يطلب اشتراك
export const requestEnrollment = async (data) => {
  const { id } = data.user;
  const { courseId, phone } = data.body;

  const cleanPhone = formatPhone(phone);

  const course = await Course.findByPk(courseId);
  if (!course) {
    throw httpError(404, "الكورس غير موجود");
  }

  const existing = await Enrollment.findOne({
    where: { userId: id, courseId },
  });

  if (existing) {
    throw httpError(409, "تم إرسال طلب مسبقًا لهذا الكورس");
  }

  const enrollment = await Enrollment.create({
    userId: id,
    courseId,
    phone: cleanPhone,
    status: "pending",
  });

  // إشعار للأدمن ومعلم الكورس جوه المنصة (فشل الإشعار مش بيفشل الطلب)
  try {
    const student = await User.findByPk(id, { attributes: ["id", "name"] });
    await notifyStaffAboutEnrollment({
      course,
      studentName: student?.name || "طالب",
      enrollmentId: enrollment.id,
    });
  } catch (error) {
    console.error("Notification error (enrollment request):", error.message);
  }

  await sendWhatsApp(
    cleanPhone,
    `📩 تم استلام طلب الاشتراك في ${course.title}\nوجاري المراجعة`
  );

  await sendWhatsApp(
    process.env.ADMIN_PHONE,
    `🚀 طلب اشتراك جديد\n📚 ${course.title}\n📱 +${cleanPhone}`
  );

  return enrollment;
};

// 🧑‍💼 2. كل الطلبات (أدمن) — مع فلترة بالحالة لو موجودة
export const getPendingEnrollments = async (data) => {
  const { status } = data.query;

  const where = {};
  if (status && ["pending", "active", "rejected"].includes(status)) {
    where.status = status;
  }

  return await Enrollment.findAll({
    where,
    include: [
      { model: User, attributes: ["id", "name", "email"] },
      { model: Course, attributes: ["id", "title", "price"] },
    ],
    order: [["createdAt", "DESC"]],
  });
};

// ✅ 3. قبول الطلب
export const approveEnrollment = async (data) => {
  const { enrollmentId } = data.params;

  const enrollment = await Enrollment.findByPk(enrollmentId, {
    include: [Course],
  });

  if (!enrollment) {
    throw httpError(404, "الطلب غير موجود");
  }

  if (enrollment.status === "active") {
    throw httpError(400, "الطلب مقبول بالفعل");
  }

  enrollment.status = "active";
  await enrollment.save();

  try {
    await notifyStudentAboutEnrollment({
      enrollment,
      course: enrollment.Course,
      status: "active",
    });
  } catch (error) {
    console.error("Notification error (approve):", error.message);
  }

  await sendWhatsApp(
    enrollment.phone,
    `🎉 تم قبول طلبك في كورس ${enrollment.Course?.title || ""}`
  );

  return enrollment;
};

// ❌ 4. رفض الطلب
export const rejectEnrollment = async (data) => {
  const { enrollmentId } = data.params;

  const enrollment = await Enrollment.findByPk(enrollmentId, {
    include: [Course],
  });

  if (!enrollment) {
    throw httpError(404, "الطلب غير موجود");
  }

  if (enrollment.status === "rejected") {
    throw httpError(400, "الطلب مرفوض بالفعل");
  }

  enrollment.status = "rejected";
  await enrollment.save();

  try {
    await notifyStudentAboutEnrollment({
      enrollment,
      course: enrollment.Course,
      status: "rejected",
    });
  } catch (error) {
    console.error("Notification error (reject):", error.message);
  }

  await sendWhatsApp(
    enrollment.phone,
    `❌ تم رفض طلبك في كورس ${enrollment.Course?.title || ""}`
  );

  return enrollment;
};

// 🎓 كورسات الطالب في كورس معين
export const getMyCourses = async (data) => {
  const { id } = data.user;
  const { courseId } = data.params;

  return await Enrollment.findAll({
    where: {
      userId: id,
      courseId,
      status: "active",
    },
    include: [{ model: Course, attributes: ["id", "title", "price"] }],
  });
};

// 📊 حالة كل كورسات الطالب
export const getStudentCoursesStatus = async (data) => {
  const { id } = data.user;

  const enrollments = await Enrollment.findAll({
    where: { userId: id },
    include: [{ model: Course, attributes: ["id", "title"] }],
  });

  return enrollments.map((enroll) => ({
    courseId: enroll.courseId,
    courseTitle: enroll.Course?.title,
    status: enroll.status,
  }));
};

// 📈 تحديث التقدم
export const updateProgress = async (data) => {
  const { id } = data.user;
  const { courseId, lessonId } = data.body;

  const enrollment = await Enrollment.findOne({
    where: {
      userId: id,
      courseId,
      status: "active",
    },
  });

  if (!enrollment) {
    throw httpError(403, "أنت غير مشترك في هذا الكورس");
  }

  // الدرس لازم يكون تابع للكورس فعلاً
  const lesson = await Lesson.findOne({ where: { id: lessonId, courseId } });
  if (!lesson) {
    throw httpError(404, "الدرس غير موجود في هذا الكورس");
  }

  let completed = enrollment.completedLessons || [];
  if (!Array.isArray(completed)) completed = [];

  if (!completed.includes(Number(lessonId))) {
    enrollment.completedLessons = [...completed, Number(lessonId)];
    await enrollment.save();
  }

  return enrollment;
};
