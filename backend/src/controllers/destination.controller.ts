import { Request, Response } from "express";

import { destinations, resolveDestination } from "../data/destinations";
import { findPoisByDestination } from "../data/pois";
import { asyncHandler } from "../middleware/async-handler.middleware";
import { HttpError } from "../utils/http-error";

export const destinationController = {
  listDestinations: asyncHandler(async (_req: Request, res: Response) => {
    res.status(200).json({
      total: destinations.length,
      destinations
    });
  }),

  getDestination: asyncHandler(async (req: Request, res: Response) => {
    const destination = resolveDestination(req.params.id);

    if (!destination) {
      throw new HttpError("Destination not found.", 404);
    }

    res.status(200).json({
      destination,
      pois: findPoisByDestination(destination.id)
    });
  })
};
