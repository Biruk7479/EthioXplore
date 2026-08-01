import { env } from "../config/env";
import { BookingRepository } from "./booking.repository";
import { HotelRepository } from "./hotel.repository";

/**
 * Shared stores for the hotel module. Hotel and booking services both read each other's data
 * (availability, ownership), so the repositories live here rather than in either service.
 */
export const hotelRepository = new HotelRepository(env.hotelDataFile);
export const bookingRepository = new BookingRepository(env.bookingDataFile);
