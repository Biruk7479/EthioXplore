import { Router } from "express";

import { hotelController } from "../controllers/hotel.controller";
import { authenticateRequest, requireRoles } from "../middleware/auth.middleware";
import { UserRole } from "../models/user.model";

export const hotelRouter = Router();

const requireHotelAdmin = [
  authenticateRequest,
  requireRoles([UserRole.ADMIN, UserRole.SUPER_ADMIN])
];

// Browsing hotels is open: travellers pick a hotel before they are asked to sign in, and only
// published hotels with a bookable room are ever returned.
hotelRouter.get("/", hotelController.listHotels);

// Registered before "/:id" so "mine" is not read as a hotel id.
hotelRouter.get("/mine", ...requireHotelAdmin, hotelController.listOwnedHotels);
hotelRouter.post("/", ...requireHotelAdmin, hotelController.createHotel);

hotelRouter.get("/:id", hotelController.getHotel);
hotelRouter.get("/:id/rooms", hotelController.listRooms);

hotelRouter.get("/:id/manage", ...requireHotelAdmin, hotelController.getOwnedHotel);
hotelRouter.patch("/:id", ...requireHotelAdmin, hotelController.updateHotel);
hotelRouter.delete("/:id", ...requireHotelAdmin, hotelController.deleteHotel);

hotelRouter.post("/:id/rooms", ...requireHotelAdmin, hotelController.createRoom);
hotelRouter.patch("/:id/rooms/:roomId", ...requireHotelAdmin, hotelController.updateRoom);
hotelRouter.delete("/:id/rooms/:roomId", ...requireHotelAdmin, hotelController.deleteRoom);

hotelRouter.get("/:id/bookings", ...requireHotelAdmin, hotelController.listHotelBookings);
