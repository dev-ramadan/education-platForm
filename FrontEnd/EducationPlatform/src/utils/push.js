import { apiFetch } from "../api/config";

// ✅ هل المتصفح بيدعم إشعارات الموبايل؟
export const isPushSupported = () =>
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

// المتصفح بيطلب المفتاح كـ Uint8Array
const urlBase64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);

  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }

  return output;
};

export const getPushPermission = () =>
  isPushSupported() ? Notification.permission : "unsupported";

// ✅ الحالة الحقيقية: مش بس إذن المتصفح، كمان هل فيه اشتراك فعلاً على الجهاز ده
export const getPushState = async () => {
  if (!isPushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";

  const registration = await navigator.serviceWorker.getRegistration("/sw.js");
  const subscription = await registration?.pushManager.getSubscription();

  if (subscription && Notification.permission === "granted") return "subscribed";

  return "off";
};

// ✅ تسجيل الـ service worker والاشتراك في الإشعارات
export const enablePush = async (token) => {
  if (!isPushSupported()) {
    throw new Error("المتصفح ده مش بيدعم إشعارات الموبايل");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("لازم تسمح بالإشعارات من إعدادات المتصفح");
  }

  const registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;

  const keyResponse = await apiFetch("/api/push/public-key");
  const publicKey = keyResponse.data.publicKey;

  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ||
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    }));

  await apiFetch("/api/push/subscribe", {
    method: "POST",
    body: subscription.toJSON(),
    token,
  });

  return subscription;
};

// ✅ إيقاف الإشعارات على الجهاز ده
export const disablePush = async (token) => {
  if (!isPushSupported()) return;

  const registration = await navigator.serviceWorker.getRegistration("/sw.js");
  const subscription = await registration?.pushManager.getSubscription();

  if (!subscription) return;

  await apiFetch("/api/push/unsubscribe", {
    method: "POST",
    body: { endpoint: subscription.endpoint },
    token,
  });

  await subscription.unsubscribe();
};
