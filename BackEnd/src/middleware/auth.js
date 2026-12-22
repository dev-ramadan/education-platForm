import jwt from "jsonwebtoken";
import User from "../db/models/User.js";

// ✅ 1. التحقق من التوكن
// التوكن بيثبت مين المستخدم، لكن الدور بنقراه من الداتابيز في كل طلب،
// فلو دور حد اتغير أو الحساب اتقفل التأثير فوري مش بعد 7 أيام.
export const auth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "يجب تسجيل الدخول أولاً" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      success: false,
      message: "الجلسة منتهية أو غير صالحة، سجل الدخول من جديد",
    });
  }

  try {
    const user = await User.findByPk(decoded.id, {
      attributes: ["id", "name", "email", "role"],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "الحساب غير موجود، سجل الدخول من جديد",
      });
    }

    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    next();
  } catch (error) {
    next(error);
  }
};

// ✅ 2. التحقق من الدور: بيشتغل بعد auth
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "يجب تسجيل الدخول أولاً" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "ليس لديك صلاحية لهذا الإجراء",
      });
    }

    next();
  };
