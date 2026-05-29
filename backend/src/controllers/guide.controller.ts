import { Request, Response } from "express";

export const guideController = {
  listGuides: (_req: Request, res: Response): void => {
    res.status(501).json({
      message: "Guide endpoint is not implemented yet."
    });
  }
};
