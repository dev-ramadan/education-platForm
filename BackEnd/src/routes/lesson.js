import { Router } from "express";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { add, deleteLessonHandler, getAll, update } from "../controller/lesson.controller.js";

export const lessonRouter = Router();

// عناوين الدروس فقط (الفيديوهات في /course/:id/content)
lessonRouter.get("/lessons/:courseId", asyncHandler(getAll));

lessonRouter.post(
  "/lesson",
  auth,
  authorize("instructor", "admin"),
  validate({
    title: { required: true, type: "string", min: 2, max: 150, label: "عنوان الدرس" },
    video_url: { required: true, type: "url", label: "رابط الفيديو" },
    courseId: { required: true, type: "integer", label: "الكورس" },
  }),
  asyncHandler(add)
);

lessonRouter.put(
  "/lesson/:id",
  auth,
  authorize("instructor", "admin"),
  asyncHandler(update)
);

lessonRouter.delete(
  "/lesson/:id",
  auth,
  authorize("instructor", "admin"),
  asyncHandler(deleteLessonHandler)
);
