// ✅ إنشاء خطأ مع كود الحالة، مثال: throw httpError(404, "الكورس غير موجود")
export const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// ✅ 404 لأي مسار غير موجود (بيتحط بعد كل الراوتس)
export const notFound = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `المسار غير موجود: ${req.method} ${req.originalUrl}`,
  });
};

// ✅ معالج الأخطاء المركزي (آخر middleware)
export const errorHandel = (err, req, res, next) => {
  const raw = Number(err.status || err.cause);
  const status = raw >= 400 && raw <= 599 ? raw : 500;

  // أخطاء السيرفر بنسجلها في اللوج، وأخطاء المستخدم لأ
  if (status === 500) {
    console.error("❌ Server error:", err);
  }

  return res.status(status).json({
    success: false,
    message: status === 500 ? "حدث خطأ في الخادم" : err.message,
    // تفاصيل الخطأ تظهر في التطوير بس
    ...(status === 500 && process.env.NODE_ENV !== "production"
      ? { detail: err.message }
      : {}),
  });
};
