import twilio from "twilio";

// ✅ العميل بيتعمل مرة واحدة، ولو الإعدادات ناقصة الرسائل بتتجاهل بهدوء
// (مش عايزين السيرفر يقع لو Twilio مش متظبط)
const isConfigured = Boolean(process.env.TWILIO_SID && process.env.TWILIO_AUTH_TOKEN);

const client = isConfigured
  ? twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// 🔥 تنظيف الرقم (للـ DB فقط)
export const formatPhone = (phone) => {
  if (!phone) return "";

  let cleaned = phone.toString().replace(/\D/g, "");

  if (cleaned.startsWith("0020")) {
    cleaned = cleaned.slice(2);
  }

  if (cleaned.startsWith("01") && cleaned.length === 11) {
    cleaned = "20" + cleaned.slice(1);
  } else if (
    (cleaned.startsWith("10") ||
      cleaned.startsWith("11") ||
      cleaned.startsWith("12") ||
      cleaned.startsWith("15")) &&
    cleaned.length === 10
  ) {
    cleaned = "20" + cleaned;
  } else if (cleaned.startsWith("20") && cleaned.length === 12) {
    // تنسيق صحيح بالفعل
  } else {
    if (cleaned.startsWith("0")) {
      cleaned = cleaned.slice(1);
    }
    if (!cleaned.startsWith("20")) {
      cleaned = "20" + cleaned;
    }
  }

  return cleaned;
};

// 🔥 تحويله لصيغة WhatsApp (للإرسال فقط)
export const toWhatsApp = (phone) => {
  if (!phone) return "";
  return `whatsapp:+${formatPhone(phone)}`;
};

// 🔥 إرسال الرسالة
export const sendWhatsApp = async (to, message) => {
  if (!client || !to) {
    console.log("ℹ️ WhatsApp skipped (not configured or no number)");
    return;
  }

  try {
    const res = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: toWhatsApp(to),
      body: message,
    });

    console.log("✅ WhatsApp sent:", res.sid);
  } catch (err) {
    // فشل الرسالة مش المفروض يفشل العملية الأساسية
    console.error("❌ WhatsApp error:", err.message);
  }
};
