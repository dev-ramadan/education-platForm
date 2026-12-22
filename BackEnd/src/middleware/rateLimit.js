// ✅ حماية بسيطة من تكرار المحاولات (مثلاً محاولات الدخول)
// في الذاكرة، مناسب لمشروع واحد على سيرفر واحد

const hits = new Map();

const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of hits) {
    if (entry.resetAt < now) hits.delete(key);
  }
}, 60 * 1000);
cleanup.unref?.();

export const rateLimit = ({ windowMs = 10 * 60 * 1000, max = 10 } = {}) => {
  return (req, res, next) => {
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();

    const entry = hits.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > entry.resetAt) {
      entry.count = 0;
      entry.resetAt = now + windowMs;
    }

    entry.count += 1;
    hits.set(key, entry);

    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        message: "محاولات كثيرة، جرب تاني بعد شوية",
      });
    }

    next();
  };
};
