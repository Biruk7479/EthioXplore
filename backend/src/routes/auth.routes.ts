import { Router } from "express";

import { authController } from "../controllers/auth.controller";
import { authenticateRequest, requireRoles } from "../middleware/auth.middleware";
import { UserRole } from "../models/user.model";

export const authRouter = Router();

authRouter.post("/signup", authController.signup);
authRouter.post("/register", authController.signup);
authRouter.post("/login", authController.login);
authRouter.get("/me", authenticateRequest, authController.me);
authRouter.patch("/me", authenticateRequest, authController.updateMe);
authRouter.post(
  "/staff",
  authenticateRequest,
  requireRoles([UserRole.SUPER_ADMIN]),
  authController.createStaffUser
);
