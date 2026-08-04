import { Request, Response } from "express";

import { asyncHandler } from "../middleware/async-handler.middleware";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { eventService } from "../services/event.service";
import { requireActor } from "../utils/actor";

const asText = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

export const eventController = {
  listEvents: asyncHandler(async (req: Request, res: Response) => {
    const events = await eventService.listEvents({
      category: asText(req.query.category),
      city: asText(req.query.city),
      search: asText(req.query.search),
      upcoming: req.query.upcoming !== "false"
    });

    res.status(200).json({ events });
  }),

  getEvent: asyncHandler(async (req: Request, res: Response) => {
    const event = await eventService.getEvent(req.params.id);
    res.status(200).json({ event });
  }),

  listOrganizedEvents: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const events = await eventService.listOrganizedEvents(requireActor(req));
    res.status(200).json({ events });
  }),

  createEvent: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const event = await eventService.createEvent(requireActor(req), req.body);
    res.status(201).json({ event });
  }),

  updateEvent: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const event = await eventService.updateEvent(requireActor(req), req.params.id, req.body);
    res.status(200).json({ event });
  }),

  deleteEvent: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await eventService.deleteEvent(requireActor(req), req.params.id);
    res.status(204).send();
  }),

  bookTickets: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const booking = await eventService.bookTickets(requireActor(req).id, req.params.id, req.body);
    res.status(201).json({ booking });
  }),

  listMyTickets: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const bookings = await eventService.listMyTickets(requireActor(req).id);
    res.status(200).json({ bookings });
  }),

  listEventBookings: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const bookings = await eventService.listEventBookings(requireActor(req), req.params.id);
    res.status(200).json({ bookings });
  }),

  listOrganizerBookings: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const bookings = await eventService.listOrganizerBookings(requireActor(req));
    res.status(200).json({ bookings });
  }),

  cancelBooking: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const booking = await eventService.cancelBooking(requireActor(req), req.params.bookingId);
    res.status(200).json({ booking });
  })
};
