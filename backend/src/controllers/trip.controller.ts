import { Request, Response } from "express";

import { asyncHandler } from "../middleware/async-handler.middleware";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { tripService } from "../services/trip.service";
import { HttpError } from "../utils/http-error";

const requireUserId = (req: AuthenticatedRequest): string => {
  if (!req.auth) {
    throw new HttpError("Authentication is required.", 401);
  }

  return req.auth.sub;
};

export const tripController = {
  planTrip: asyncHandler(async (req: Request, res: Response) => {
    res.status(200).json({ trip: tripService.planTrip(req.body) });
  }),

  listRecommendations: asyncHandler(async (_req: Request, res: Response) => {
    res.status(200).json({ recommendations: tripService.getRecommendations() });
  }),

  listTrips: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const trips = await tripService.listTrips(requireUserId(req));
    res.status(200).json(trips);
  }),

  createTrip: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const trip = await tripService.createTrip(requireUserId(req), req.body);
    res.status(201).json({ trip });
  }),

  getTrip: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const trip = await tripService.getTrip(requireUserId(req), req.params.id);
    res.status(200).json({ trip });
  }),

  updateTrip: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const trip = await tripService.updateTrip(requireUserId(req), req.params.id, req.body);
    res.status(200).json({ trip });
  }),

  deleteTrip: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await tripService.deleteTrip(requireUserId(req), req.params.id);
    res.status(204).send();
  }),

  startTrip: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const trip = await tripService.startTrip(requireUserId(req), req.params.id);
    res.status(200).json({ trip });
  }),

  completeTrip: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const trip = await tripService.completeTrip(requireUserId(req), req.params.id);
    res.status(200).json({ trip });
  }),

  getTimeline: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const timeline = await tripService.getTimeline(requireUserId(req), req.params.id);
    res.status(200).json({ timeline });
  }),

  checkIn: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const trip = await tripService.checkIn(
      requireUserId(req),
      req.params.id,
      req.params.activityId
    );
    res.status(200).json({ trip });
  })
};
