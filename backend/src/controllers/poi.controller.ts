import { Request, Response } from "express";

export const poiController = {
  listPois: (_req: Request, res: Response): void => {
    res.status(501).json({
      message: "Points of interest endpoint is not implemented yet."
    });
  }
};
