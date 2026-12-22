import { Router } from "express";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  add,
  getContent,
  getAll,
  getSingel,
  myCoursesStatus,
  deleteCourseHandler,
} from "../controller/course.controller.js";

export const courseRouter = Router();

// ⚠️ الترتيب مهم: /course/status قبل /course/:id
courseRouter.get("/course", asyncHandler(getAll));
courseRouter.get("/course/status", auth, asyncHandler(myCoursesStatus));
courseRouter.get("/course/:id/content", auth, asyncHandler(getContent));
courseRouter.get("/course/:id", asyncHandler(getSingel));

courseRouter.post(
  "/course",
  auth,
  authorize("instructor", "admin"),
  validate({
    title: { required: true, type: "string", min: 3, max: 120, label: "عنوان الكورس" },
    description: { required: true, type: "string", min: 10, max: 2000, label: "وصف الكورس" },
    price: { required: true, type: "number", minValue: 0, label: "السعر" },
  }),
  asyncHandler(add)
);

courseRouter.delete(
  "/course/:courseId",
  auth,
  authorize("instructor", "admin"),
  asyncHandler(deleteCourseHandler)
);
