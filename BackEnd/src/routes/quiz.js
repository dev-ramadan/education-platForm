import { Router } from "express";
import { add, getAll, getSingel } from "../controller/quiz.controller.js";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const quizRouter = Router();

quizRouter.get("/quiz/course/:courseId", asyncHandler(getAll));
quizRouter.get("/quiz/:id", asyncHandler(getSingel));

quizRouter.post(
  "/quiz",
  auth,
  authorize("instructor", "admin"),
  validate({
    title: { required: true, type: "string", min: 2, max: 150, label: "عنوان الامتحان" },
    courseId: { required: true, type: "integer", label: "الكورس" },
    time: { required: true, type: "integer", minValue: 1, label: "مدة الامتحان" },
  }),
  asyncHandler(add)
);
