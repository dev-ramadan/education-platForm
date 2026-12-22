import { Router } from "express";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { add, getAll } from "../controller/question.controller.js";

export const questionRouter = Router();

questionRouter.get("/question/quiz/:quizId", asyncHandler(getAll));

questionRouter.post(
  "/question",
  auth,
  authorize("instructor", "admin"),
  validate({
    question: { required: true, type: "string", min: 5, max: 500, label: "نص السؤال" },
    quizId: { required: true, type: "integer", label: "الامتحان" },
  }),
  asyncHandler(add)
);
