import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { validate } from "../utils/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { publicKey, subscribe, unsubscribe } from "../controller/push.controller.js";

export const pushRouter = Router();

// المفتاح العام مش سر — الفرونت محتاجه عشان يشترك
pushRouter.get("/push/public-key", asyncHandler(publicKey));

pushRouter.post(
  "/push/subscribe",
  auth,
  validate({ endpoint: { required: true, type: "string", label: "الاشتراك" } }),
  asyncHandler(subscribe)
);

pushRouter.post("/push/unsubscribe", auth, asyncHandler(unsubscribe));
