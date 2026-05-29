import { Request, Response } from "express";

const notImplemented = (_req: Request, res: Response): void => {
  res.status(501).json({
    message: "Authentication endpoint is not implemented yet."
  });
};

export const authController = {
  login: notImplemented,
  signup: notImplemented
};
