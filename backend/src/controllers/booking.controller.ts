import { Response } from "express";

import { asyncHandler } from "../middleware/async-handler.middleware";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { bookingService } from "../services/booking.service";
import { requireActor } from "../utils/actor";

export const bookingController = {
  createBooking: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const booking = await bookingService.createBooking(requireActor(req).id, req.body);
    res.status(201).json({ booking });
  }),

  listMyBookings: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const bookings = await bookingService.listMyBookings(requireActor(req).id);
    res.status(200).json({ bookings });
  }),

  listOwnerBookings: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const bookings = await bookingService.listOwnerBookings(requireActor(req));
    res.status(200).json({ bookings });
  }),

  getBooking: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const booking = await bookingService.getBooking(requireActor(req), req.params.id);
    res.status(200).json({ booking });
  }),

  cancelBooking: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const booking = await bookingService.cancelBooking(requireActor(req), req.params.id);
    res.status(200).json({ booking });
  })
};
