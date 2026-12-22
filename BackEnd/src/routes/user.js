import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { addUser, getInstructor, loginUser, users } from "../controller/user.controller.js";

export const userRouter = Router();

// إنشاء حساب — 10 محاولات كل 10 دقايق من نفس الـ IP
userRouter.post(
  "/create",
  rateLimit({ max: 10 }),
  validate({
    name: { required: true, type: "string", min: 2, max: 60, label: "الاسم" },
    email: { required: true, type: "email", label: "البريد الإلكتروني" },
    password: { required: true, type: "string", min: 6, max: 72, label: "كلمة المرور" },
  }),
  asyncHandler(addUser)
);

// تسجيل الدخول — 10 محاولات كل 10 دقايق (حماية من تخمين الباسورد)
userRouter.post(
  "/login",
  rateLimit({ max: 10 }),
  validate({
    email: { required: true, type: "email", label: "البريد الإلكتروني" },
    password: { required: true, type: "string", label: "كلمة المرور" },
  }),
  asyncHandler(loginUser)
);

// كل المستخدمين — للأدمن فقط
userRouter.get("/users", auth, authorize("admin"), asyncHandler(users));

// بيانات المحاضر — عامة وبترجع الاسم والدور بس
userRouter.get("/instructor/:id", asyncHandler(getInstructor));
