/**
 * WhatsApp Cloud API (Meta) — جاهز للتشغيل لكن مش مفعّل.
 * بيتشغل بس لما WA_TOKEN و WA_PHONE_ID يكونوا موجودين في البيئة.
 * كل حاجة هنا lazy: مفيش قراءة env ولا import وقت تحميل الموديول،
 * عشان أي إعداد ناقص مايوقعش السيرفر.
 */

const API_VERSION = process.env.WA_API_VERSION || "v21.0";

const isConfigured = () =>
  Boolean(process.env.WA_TOKEN && process.env.WA_PHONE_ID);

const normalize = (phone) => String(phone || "").replace(/\D/g, "");

export const sendWhatsAppCloud = async (phone, message) => {
  const to = normalize(phone);

  if (!isConfigured()) {
    console.log("ℹ️ WhatsApp Cloud skipped (WA_TOKEN / WA_PHONE_ID missing)");
    return { sent: false, reason: "not_configured" };
  }

  if (!to) {
    console.log("ℹ️ WhatsApp Cloud skipped (no phone number)");
    return { sent: false, reason: "no_phone" };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${API_VERSION}/${process.env.WA_PHONE_ID}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.WA_TOKEN}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to,
          type: "text",
          text: { body: message },
        }),
      }
    );

    if (!response.ok) {
      const details = await response.text().catch(() => "");
      console.error("❌ WhatsApp Cloud error:", response.status, details.slice(0, 200));
      return { sent: false, reason: "api_error", status: response.status };
    }

    console.log("✅ WhatsApp Cloud sent to", to);
    return { sent: true };
  } catch (error) {
    console.error("❌ WhatsApp Cloud error:", error.message);
    return { sent: false, reason: "network_error" };
  }
};
