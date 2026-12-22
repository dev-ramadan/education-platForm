import Notification from "../db/models/Notification.js";
import User from "../db/models/User.js";
import Course from "../db/models/Course.js";
import { httpError } from "../utils/errorHandeler.js";
import { sendPushToUser } from "./push.js";
import { sendWhatsAppCloud } from "./whatsappCloud.js";

// ✅ إنشاء إشعار لمستخدم واحد
export const createNotification = async ({ userId, type, title, message, link, phone }) => {
  const notification = await Notification.create({ userId, type, title, message, link });

  // إشعار الموبايل (لو المستخدم مفعّله) — فشله مش بيفشل العملية الأساسية
  sendPushToUser(userId, { title, body: message, link }).catch((error) =>
    console.error("Push error:", error.message)
  );

  // واتساب (لو الإعدادات موجودة) — نفس الفكرة، فشله مش بيفشل الإشعار
  sendWhatsAppCloud(phone, `${title}\n${message || ""}`).catch((error) =>
    console.error("WhatsApp Cloud error:", error.message)
  );

  return notification;
};

// ✅ إشعار لكل الأدمنز + معلم الكورس (من غير تكرار)
export const notifyStaffAboutEnrollment = async ({ course, studentName, enrollmentId }) => {
  const admins = await User.findAll({ where: { role: "admin" }, attributes: ["id"] });

  const recipientIds = new Set(admins.map((admin) => admin.id));
  if (course.instructorId) recipientIds.add(course.instructorId);

  const notifications = await Notification.bulkCreate(
    [...recipientIds].map((userId) => ({
      userId,
      type: "enrollment_request",
      title: "طلب اشتراك جديد",
      message: `${studentName} طلب الاشتراك في كورس "${course.title}"`,
      link: "/dashboard/orders",
    }))
  );

  // نفس الإشعار على الموبايل لكل مستلم
  notifications.forEach((notification) => {
    sendPushToUser(notification.userId, {
      title: notification.title,
      body: notification.message,
      link: notification.link,
    }).catch((error) => console.error("Push error:", error.message));

    // رقم الأدمن من البيئة (اختياري) — لو مش موجود بيتجاهل بهدوء
    sendWhatsAppCloud(
      process.env.ADMIN_PHONE,
      `${notification.title}\n${notification.message}`
    ).catch((error) => console.error("WhatsApp Cloud error:", error.message));
  });

  return notifications;
};

// ✅ إشعار للطالب بنتيجة طلبه
export const notifyStudentAboutEnrollment = async ({ enrollment, course, status }) => {
  const approved = status === "active";

  return await createNotification({
    userId: enrollment.userId,
    phone: enrollment.phone,
    type: approved ? "enrollment_approved" : "enrollment_rejected",
    title: approved ? "تم قبول اشتراكك" : "تم رفض طلب اشتراكك",
    message: approved
      ? `تم قبول اشتراكك في كورس "${course.title}"، تقدر تبدأ الدروس الآن`
      : `تم رفض طلب اشتراكك في كورس "${course.title}"`,
    link: approved ? `/course/${course.id}` : "/profile",
  });
};

// ✅ إشعارات المستخدم نفسه (آخر 50)
export const getMyNotifications = async (data) => {
  return await Notification.findAll({
    where: { userId: data.user.id },
    attributes: ["id", "type", "title", "message", "link", "isRead", "createdAt"],
    order: [["createdAt", "DESC"]],
    limit: 50,
  });
};

// ✅ عدد غير المقروء
export const getUnreadCount = async (data) => {
  const count = await Notification.count({
    where: { userId: data.user.id, isRead: false },
  });

  return { unread: count };
};

// ✅ تعليم إشعار كمقروء — لازم يكون إشعاره هو
export const markAsRead = async (data) => {
  const notification = await Notification.findByPk(data.params.id);

  if (!notification) {
    throw httpError(404, "الإشعار غير موجود");
  }

  if (notification.userId !== data.user.id) {
    throw httpError(403, "هذا الإشعار ليس لك");
  }

  if (!notification.isRead) {
    notification.isRead = true;
    await notification.save();
  }

  return notification;
};

// ✅ تعليم الكل كمقروء
export const markAllAsRead = async (data) => {
  const [updated] = await Notification.update(
    { isRead: true },
    { where: { userId: data.user.id, isRead: false } }
  );

  return { updated };
};
