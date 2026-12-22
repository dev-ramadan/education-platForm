import jwt from "jsonwebtoken";

// ✅ 1. التحقق من التوكن: بيحط بيانات المستخدم في req.user
export const auth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      success: false,
      message: "يجب تسجيل الدخول أولاً",
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "الجلسة منتهية أو غير صالحة، سجل الدخول من جديد",
    });
  }
};

// ✅ 2. التحقق من الدور: بيشتغل بعد auth
// مثال: authorize("admin") أو authorize("admin", "instructor")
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
