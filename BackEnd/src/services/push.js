import { createRequire } from "module";
import PushSubscription from "../db/models/PushSubscription.js";
import { httpError } from "../utils/errorHandeler.js";

// web-push مكتبة CommonJS، فبنحمّلها بالطريقة دي جوه مشروع ESM
const require = createRequire(import.meta.url);
const webpush = require("web-push");

// ✅ إعداد VAPID — لو المفاتيح مش متظبطة، الإرسال بيتحول لـ no-op
const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT || "mailto:admin@example.com";

const isConfigured = Boolean(publicKey && privateKey);

if (isConfigured) {
  webpush.setVapidDetails(subject, publicKey, privateKey);
} else {
  console.log("ℹ️ Web Push disabled (VAPID keys missing)");
}

export const getPublicKey = () => {
  if (!isConfigured) {
    throw httpError(503, "إشعارات الموبايل غير مفعّلة على السيرفر");
  }

  return { publicKey };
};

// ✅ حفظ اشتراك المتصفح للمستخدم الحالي
export const saveSubscription = async (data) => {
  const { endpoint, keys } = data.body;

  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    throw httpError(400, "بيانات الاشتراك غير مكتملة");
  }

  const [subscription] = await PushSubscription.upsert({
    userId: data.user.id,
    endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
  });

  return { id: subscription.id };
};

// ✅ حذف اشتراك (لما المستخدم يقفل الإشعارات)
export const removeSubscription = async (data) => {
  const { endpoint } = data.body;

  if (!endpoint) {
    throw httpError(400, "الاشتراك مطلوب");
  }

  await PushSubscription.destroy({ where: { userId: data.user.id, endpoint } });

  return { removed: true };
};

// ✅ إرسال إشعار لمستخدم واحد على كل أجهزته
export const sendPushToUser = async (userId, payload) => {
  if (!isConfigured) {
    console.log("ℹ️ Push skipped (VAPID keys missing)");
    return;
  }

  const subscriptions = await PushSubscription.findAll({ where: { userId } });
  if (subscriptions.length === 0) return;

  const body = JSON.stringify(payload);

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          body
        );
      } catch (error) {
        // 404 / 410 يعني الاشتراك انتهى، بنمسحه
        if (error.statusCode === 404 || error.statusCode === 410) {
          await subscription.destroy();
        } else {
          console.error("Push error:", error.statusCode || error.message);
        }
      }
    })
  );
};
