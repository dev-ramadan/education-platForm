import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../db/models/User.js";
import { httpError } from "../utils/errorHandeler.js";

// ✅ بيانات المستخدم اللي مسموح تخرج للعميل (من غير الباسورد)
const publicFields = ["id", "name", "email", "role", "createdAt"];

// ✅ إنشاء حساب: الدور دايماً "student"
// مهما كان اللي مبعوت في الـ body، مفيش حد يعمل نفسه أدمن من الـ API
export const createUser = async (data) => {
  const { name, email, password } = data.body;

  const normalizedEmail = String(email).trim().toLowerCase();

  const existing = await User.findOne({ where: { email: normalizedEmail } });
  if (existing) {
    throw httpError(409, "هذا البريد مستخدم بالفعل");
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
    role: "student",
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

// ✅ تسجيل الدخول
export const login = async (data) => {
  const { email, password } = data.body;

  const user = await User.findOne({
    where: { email: String(email).trim().toLowerCase() },
  });

  // نفس الرسالة في الحالتين (الإيميل مش موجود أو الباسورد غلط)
  if (!user) {
    throw httpError(401, "البريد الإلكتروني أو كلمة المرور غير صحيحة");
  }

  const isMatch = await bcrypt.compare(String(password), user.password);
  if (!isMatch) {
    throw httpError(401, "البريد الإلكتروني أو كلمة المرور غير صحيحة");
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  return {
    token,
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

// ✅ كل المستخدمين (للأدمن فقط) — من غير كلمة المرور
export const getUsers = async () => {
  return await User.findAll({
    attributes: publicFields,
    order: [["createdAt", "DESC"]],
  });
};

// ✅ بيانات المحاضر اللي تظهر في صفحة الكورس (عامة)
export const getInstructorById = async (data) => {
  const { id } = data.params;

  const user = await User.findByPk(id, {
    attributes: ["id", "name", "role"],
  });

  if (!user) {
    throw httpError(404, "المحاضر غير موجود");
  }

  return user;
};
