import "dotenv/config";
import express from "express";
import cors from "cors";
import bootstrap from "./src/app.js";
import { securityHeaders } from "./src/middleware/securityHeaders.js";
import { rateLimit } from "./src/middleware/rateLimit.js";

// ✅ التأكد من متغيرات البيئة الأساسية قبل ما السيرفر يشتغل
const requiredEnv = ["DATABASE_URL", "JWT_SECRET"];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  console.error(`❌ متغيرات بيئة ناقصة: ${missingEnv.join(", ")}`);
  process.exit(1);
}

const app = express();

// ✅ الأصول المسموح لها (تقدر تضيف عليها من CORS_ORIGINS)
// الأصول المسموحة: الفرونت على Vercel + نفس دومين الـ API.
// localhost بيتضاف في التطوير بس.
const defaultOrigins = [
  "https://edu-plat-form.vercel.app",
  "https://education-platform-sable-zeta.vercel.app",
];

if (process.env.NODE_ENV !== "production") {
  defaultOrigins.push("http://localhost:5173", "http://localhost:4173");
}

const allowedOrigins = (
  process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",").join(",") : defaultOrigins.join(",")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.set("trust proxy", 1);
app.disable("x-powered-by");

// هيدرز أمان على كل الردود
app.use(securityHeaders);

// حد عام لكل الـ API، وحد أضيق على الدخول والتسجيل في الراوتر
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, keyBy: "ip" }));

app.use(
  cors({
    origin: (origin, callback) => {
      // الطلبات من غير Origin (Postman / سيرفر لسيرفر) مسموحة
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));

// ✅ health check
app.get("/", (req, res) => {
  res.json({ success: true, message: "Server is running 🚀" });
});

// ✅ الراوتس والأخطاء
bootstrap(app, express);

const port = process.env.PORT || 3000;

app.listen(port, "0.0.0.0", () => {
  console.log(`server is running on port ${port}`);
});

export default app;
