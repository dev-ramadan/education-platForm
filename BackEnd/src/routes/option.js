import { Router } from "express";
import { auth, authorize } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { add } from "../controller/option.controller.js";

export const optionRouter = Router();

optionRouter.post(
  "/option",
  auth,
  authorize("instructor", "admin"),
  validate({
    questionId: { required: true, type: "integer", label: "السؤال" },
    options: { required: true, type: "array", label: "الاختيارات" },
  }),
  asyncHandler(add)
);
