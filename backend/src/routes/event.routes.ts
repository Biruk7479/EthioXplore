import { Router } from "express";

import { eventController } from "../controllers/event.controller";
import { authenticateRequest, requireRoles } from "../middleware/auth.middleware";
import { UserRole } from "../models/user.model";

export const eventRouter = Router();

const requireOrganizer = [
  authenticateRequest,
  requireRoles([UserRole.ADMIN, UserRole.SUPER_ADMIN])
];

// Browsing events is open; buying a ticket needs an account.
eventRouter.get("/", eventController.listEvents);

// Literal paths first, so "mine" and "bookings" are not read as event ids.
eventRouter.get("/mine", ...requireOrganizer, eventController.listOrganizedEvents);
eventRouter.get("/bookings/me", authenticateRequest, eventController.listMyTickets);
eventRouter.get("/bookings/organized", ...requireOrganizer, eventController.listOrganizerBookings);
eventRouter.post("/bookings/:bookingId/cancel", authenticateRequest, eventController.cancelBooking);

eventRouter.post("/", ...requireOrganizer, eventController.createEvent);
eventRouter.get("/:id", eventController.getEvent);
eventRouter.patch("/:id", ...requireOrganizer, eventController.updateEvent);
eventRouter.delete("/:id", ...requireOrganizer, eventController.deleteEvent);

eventRouter.post("/:id/bookings", authenticateRequest, eventController.bookTickets);
eventRouter.get("/:id/bookings", ...requireOrganizer, eventController.listEventBookings);
