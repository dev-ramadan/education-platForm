import { Router } from "express";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { add, myResults, allResults } from "../controller/result.controller.js";

export const resultRouter = Router();

// تسليم الامتحان (السيرفر هو اللي بيحسب الدرجة)
resultRouter.post(
  "/result",
  auth,
  validate({
    quizId: { required: true, type: "integer", label: "الامتحان" },
    answers: { required: true, type: "array", label: "الإجابات" },
  }),
  asyncHandler(add)
);

resultRouter.get("/result/my-results", auth, asyncHandler(myResults));

resultRouter.get(
  "/result/all",
  auth,
  authorize("admin", "instructor"),
  asyncHandler(allResults)
);
