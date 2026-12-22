import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import {
  approve,
  getPending,
  myCourses,
  reject,
  request,
  progress,
  myStatus,
} from "../controller/enrollment.controller.js";

export const enrollmentRouter = Router();

// 🧑‍🎓 الطالب يطلب اشتراك
enrollmentRouter.post(
  "/enrollment",
  auth,
  validate({
    courseId: { required: true, type: "integer", label: "الكورس" },
    phone: { required: true, type: "string", min: 10, max: 16, label: "رقم الهاتف" },
  }),
  asyncHandler(request)
);

// 🧑‍💼 الأدمن بس
enrollmentRouter.get("/enrollment/pending", auth, authorize("admin"), asyncHandler(getPending));

enrollmentRouter.put(
  "/enrollment/approve/:enrollmentId",
  auth,
  authorize("admin"),
  asyncHandler(approve)
);

enrollmentRouter.put(
  "/enrollment/reject/:enrollmentId",
  auth,
  authorize("admin"),
  asyncHandler(reject)
);

// 🎓 الطالب
enrollmentRouter.get("/enrollment/my-courses/:courseId", auth, asyncHandler(myCourses));
enrollmentRouter.get("/enrollment/status", auth, asyncHandler(myStatus));

enrollmentRouter.put(
  "/enrollment/progress",
  auth,
  validate({
    courseId: { required: true, type: "integer", label: "الكورس" },
    lessonId: { required: true, type: "integer", label: "الدرس" },
  }),
  asyncHandler(progress)
);
