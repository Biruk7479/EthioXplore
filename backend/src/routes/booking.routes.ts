import { Router } from "express";

import { bookingController } from "../controllers/booking.controller";
import { authenticateRequest, requireRoles } from "../middleware/auth.middleware";
import { UserRole } from "../models/user.model";

export const bookingRouter = Router();

bookingRouter.use(authenticateRequest);

// Registered before "/:id" so the literal path is not read as a booking id.
bookingRouter.get(
  "/owned",
  requireRoles([UserRole.ADMIN, UserRole.SUPER_ADMIN]),
  bookingController.listOwnerBookings
);

bookingRouter.post("/", bookingController.createBooking);
bookingRouter.get("/", bookingController.listMyBookings);
bookingRouter.get("/:id", bookingController.getBooking);
bookingRouter.post("/:id/cancel", bookingController.cancelBooking);
