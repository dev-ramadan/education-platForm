import { Sequelize } from "sequelize";
import "dotenv/config";
import pg from "pg";

// ✅ SSL بيتفعل تلقائياً في الإنتاج، وممكن تتحكم فيه بـ DB_SSL
const useSsl =
  process.env.DB_SSL === "true" ||
  (process.env.NODE_ENV === "production" && process.env.DB_SSL !== "false");

export const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  dialectModule: pg,
  protocol: "postgres",
  logging: false,
  ...(useSsl
    ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } }
    : {}),
});

// ✅ اتصال بالداتا بيز
export const connectionDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected ✅");
  } catch (error) {
    console.error("DB connection error ❌", error.message);
    throw error;
  }
};

// ✅ إنشاء الجداول — في التطوير بس
// في الإنتاج بنستخدم migrations، مش sync({ alter: true })
export const syncModels = async () => {
  try {
    if (process.env.NODE_ENV === "production" && process.env.DB_SYNC !== "true") {
      // في الإنتاج بنعمل الجداول الناقصة بس (create if not exists).
      // تعديل جدول موجود بيبقى بـ migration، مش alter على كل تشغيل.
      await sequelize.sync();
      console.log("Models synced (create missing only) ✅");
      return;
    }

    await sequelize.sync({ alter: true });
    console.log("Models synced ✅");
  } catch (error) {
    console.error("Sync error ❌", error.message);
  }
};
