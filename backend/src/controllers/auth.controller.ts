import { Request, Response } from "express";

import { asyncHandler } from "../middleware/async-handler.middleware";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { UserRole } from "../models/user.model";
import { authService } from "../services/auth.service";
import { HttpError } from "../utils/http-error";

export const authController = {
  signup: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password
    });

    res.status(201).json(result);
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login({
      email: req.body.email,
      password: req.body.password,
      ipAddress: req.ip || "unknown"
    });

    res.status(200).json(result);
  }),

  me: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.auth) {
      throw new HttpError("Authentication is required.", 401);
    }

    const user = await authService.getSafeUserById(req.auth.sub);
    res.status(200).json({ user });
  }),

  updateMe: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.auth) {
      throw new HttpError("Authentication is required.", 401);
    }

    const user = await authService.updateProfile(req.auth.sub, {
      name: req.body.name,
      bio: req.body.bio,
      location: req.body.location,
      phone: req.body.phone,
      avatarUrl: req.body.avatarUrl
    });

    res.status(200).json({ user });
  }),

  createStaffUser: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const role = req.body.role;

    if (role !== UserRole.ADMIN && role !== UserRole.SUPER_ADMIN) {
      throw new HttpError("Role must be either admin or super_admin.", 400);
    }

    const user = await authService.createPrivilegedUser({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role
    });

    res.status(201).json({ user });
  })
};
