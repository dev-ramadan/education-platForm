import { Router } from "express";
import { auth, authorize } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getStats } from "../controller/dashboard.controller.js";

export const dashboardRouter = Router();

dashboardRouter.get(
  "/dashboard/stats",
  auth,
  authorize("admin", "instructor"),
  asyncHandler(getStats)
);
