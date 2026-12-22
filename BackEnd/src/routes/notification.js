import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getAll, read, readAll, unreadCount } from "../controller/notification.controller.js";

export const notificationRouter = Router();

// كل الراوتس دي خاصة بالمستخدم نفسه — الخدمة بتفلتر بـ req.user.id
notificationRouter.get("/notification", auth, asyncHandler(getAll));
notificationRouter.get("/notification/unread-count", auth, asyncHandler(unreadCount));
notificationRouter.put("/notification/read-all", auth, asyncHandler(readAll));
notificationRouter.put("/notification/:id/read", auth, asyncHandler(read));

export default notificationRouter;
