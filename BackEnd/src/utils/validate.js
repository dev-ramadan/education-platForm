// ✅ تحقق بسيط من بيانات الـ body قبل ما توصل للداتابيز
// مثال: router.post("/course", validate({ title: { required: true, min: 3 } }), handler)

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rules = {
  string: (value) => typeof value === "string",
  email: (value) => emailRegex.test(String(value)),
  number: (value) => value !== "" && !Number.isNaN(Number(value)),
  integer: (value) => Number.isInteger(Number(value)),
  boolean: (value) => typeof value === "boolean",
  array: (value) => Array.isArray(value),
  url: (value) => {
    try {
      const url = new URL(String(value));
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  },
};

const isEmpty = (value) =>
  value === undefined || value === null || String(value).trim() === "";

export const validate = (schema) => (req, res, next) => {
  const errors = [];

  for (const [field, rule] of Object.entries(schema)) {
    const label = rule.label || field;
    const value = req.body?.[field];

    if (isEmpty(value)) {
      if (rule.required) errors.push(`${label} مطلوب`);
      continue;
    }

    if (rule.type && rules[rule.type] && !rules[rule.type](value)) {
      errors.push(`${label} غير صالح`);
      continue;
    }

    if (rule.min !== undefined && String(value).trim().length < rule.min) {
      errors.push(`${label} يجب أن يكون ${rule.min} أحرف على الأقل`);
    }

    if (rule.max !== undefined && String(value).trim().length > rule.max) {
      errors.push(`${label} يجب أن يكون ${rule.max} حرف كحد أقصى`);
    }

    if (rule.minValue !== undefined && Number(value) < rule.minValue) {
      errors.push(`${label} يجب أن يكون ${rule.minValue} أو أكثر`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  next();
};
