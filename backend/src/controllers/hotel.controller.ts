import { Request, Response } from "express";

import { HotelSearchQuery } from "../models/hotel.model";
import { asyncHandler } from "../middleware/async-handler.middleware";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { bookingService } from "../services/booking.service";
import { hotelService, StayFilter } from "../services/hotel.service";
import { requireActor } from "../utils/actor";

const asText = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const asNumber = (value: unknown): number | undefined => {
  const parsed = Number(value);
  return typeof value === "string" && value.trim() && Number.isFinite(parsed) ? parsed : undefined;
};

const asSort = (value: unknown): HotelSearchQuery["sort"] =>
  value === "price" || value === "rating" || value === "name" ? value : undefined;

const readStayFilter = (req: Request): StayFilter => ({
  checkIn: asText(req.query.checkIn),
  checkOut: asText(req.query.checkOut),
  guests: asNumber(req.query.guests)
});

export const hotelController = {
  listHotels: asyncHandler(async (req: Request, res: Response) => {
    const stay = readStayFilter(req);
    const hotels = await hotelService.listHotels({
      ...stay,
      city: asText(req.query.city),
      search: asText(req.query.search),
      maxPrice: asNumber(req.query.maxPrice),
      minRating: asNumber(req.query.minRating),
      sort: asSort(req.query.sort)
    });

    res.status(200).json({ hotels });
  }),

  getHotel: asyncHandler(async (req: Request, res: Response) => {
    const hotel = await hotelService.getHotel(req.params.id, readStayFilter(req));
    res.status(200).json({ hotel });
  }),

  listRooms: asyncHandler(async (req: Request, res: Response) => {
    const rooms = await hotelService.listRooms(req.params.id, readStayFilter(req));
    res.status(200).json({ rooms });
  }),

  // ── Admin ────────────────────────────────────────────────────────────────

  listOwnedHotels: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const hotels = await hotelService.listOwnedHotels(requireActor(req));
    res.status(200).json({ hotels });
  }),

  getOwnedHotel: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const hotel = await hotelService.getOwnedHotel(requireActor(req), req.params.id);
    res.status(200).json({ hotel });
  }),

  createHotel: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const hotel = await hotelService.createHotel(requireActor(req), req.body);
    res.status(201).json({ hotel });
  }),

  updateHotel: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const hotel = await hotelService.updateHotel(requireActor(req), req.params.id, req.body);
    res.status(200).json({ hotel });
  }),

  deleteHotel: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await hotelService.deleteHotel(requireActor(req), req.params.id);
    res.status(204).send();
  }),

  createRoom: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const room = await hotelService.createRoom(requireActor(req), req.params.id, req.body);
    res.status(201).json({ room });
  }),

  updateRoom: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const room = await hotelService.updateRoom(
      requireActor(req),
      req.params.id,
      req.params.roomId,
      req.body
    );

    res.status(200).json({ room });
  }),

  deleteRoom: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await hotelService.deleteRoom(requireActor(req), req.params.id, req.params.roomId);
    res.status(204).send();
  }),

  listHotelBookings: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const bookings = await bookingService.listHotelBookings(requireActor(req), req.params.id);
    res.status(200).json({ bookings });
  })
};
