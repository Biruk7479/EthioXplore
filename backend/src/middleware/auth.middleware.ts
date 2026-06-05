import { NextFunction, Request, RequestHandler, Response } from "express";

import { UserRole } from "../models/user.model";
import { TokenPayload, TokenService } from "../services/token.service";
import { env } from "../config/env";
import { HttpError } from "../utils/http-error";

const tokenService = new TokenService(env.authJwtSecret, env.authAccessTokenTtlSeconds);

export interface AuthenticatedRequest extends Request {
  auth?: TokenPayload;
}

export const authenticateRequest: RequestHandler = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new HttpError("Authentication is required.", 401);
    }

    const token = authorization.slice("Bearer ".length).trim();
    req.auth = tokenService.verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRoles = (roles: UserRole[]): RequestHandler => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      next(new HttpError("Authentication is required.", 401));
      return;
    }

    if (!roles.includes(req.auth.role)) {
      next(new HttpError("You do not have permission to perform this action.", 403));
      return;
    }

    next();
  };
};
