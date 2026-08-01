import { randomInt, randomUUID } from "crypto";

import { BookingStatus, CreateBookingInput, StoredBooking } from "../models/hotel.model";
import { UserRole } from "../models/user.model";
import { HttpError } from "../utils/http-error";
import { authService } from "./auth.service";
import { countBookedRooms, parseStay } from "./availability";
import { BookingRepository } from "./booking.repository";
import { HotelRepository } from "./hotel.repository";
import { bookingRepository, hotelRepository } from "./hotel-store";
import { Actor } from "./hotel.service";

const MAX_ROOMS_PER_BOOKING = 5;
const DEFAULT_PAYMENT_METHOD = "Chapa (****5678)";

/** What the API returns: everything on the booking except the hotel owner's user id. */
export type BookingView = Omit<StoredBooking, "hotelOwnerId">;

export class BookingService {
  constructor(
    private readonly hotels: HotelRepository,
    private readonly bookings: BookingRepository
  ) {}

  async createBooking(userId: string, input: CreateBookingInput): Promise<BookingView> {
    const hotelId = this.validateId(input.hotelId, "Hotel id");
    const roomId = this.validateId(input.roomId, "Room id");

    const hotel = await this.hotels.findHotelById(hotelId);

    if (!hotel || !hotel.isPublished) {
      throw new HttpError("Hotel not found.", 404);
    }

    const room = await this.hotels.findRoomById(roomId);

    if (!room || room.hotelId !== hotel.id || !room.isActive) {
      throw new HttpError("Room not found.", 404);
    }

    const stay = parseStay(input.checkIn, input.checkOut);
    const today = new Date().toISOString().slice(0, 10);

    if (stay.checkIn < today) {
      throw new HttpError("Check-in date cannot be in the past.", 400);
    }

    const rooms = this.validateInteger(
      input.rooms ?? 1,
      "Number of rooms",
      1,
      MAX_ROOMS_PER_BOOKING
    );
    const guests = this.validateInteger(
      input.guests,
      "Number of guests",
      1,
      room.maxGuests * rooms
    );
    const paymentMethod = this.validatePaymentMethod(input.paymentMethod);
    const guest = await authService.getSafeUserById(userId);

    const now = new Date().toISOString();
    const totalPrice = Math.round(room.pricePerNight * stay.nights * rooms * 100) / 100;

    // The availability check and the write happen under one lock so two travellers cannot both
    // take the last room.
    const booking = await this.bookings.createChecked((existing) => {
      const alreadyBooked = countBookedRooms(existing, room.id, stay);
      const roomsLeft = room.quantity - alreadyBooked;

      if (roomsLeft < rooms) {
        throw new HttpError(
          roomsLeft <= 0
            ? "That room is fully booked for the selected dates."
            : `Only ${roomsLeft} of those rooms are left for the selected dates.`,
          409
        );
      }

      return {
        id: randomUUID(),
        reference: this.nextReference(existing),
        userId,
        guestName: guest.name,
        guestEmail: guest.email,
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelCity: hotel.city,
        hotelAddress: hotel.address,
        hotelOwnerId: hotel.ownerId,
        roomId: room.id,
        roomName: room.name,
        roomBedType: room.bedType,
        roomImageUrl: room.imageUrl ?? hotel.imageUrl,
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        nights: stay.nights,
        guests,
        rooms,
        pricePerNight: room.pricePerNight,
        totalPrice,
        currency: "ETB",
        paymentMethod,
        status: BookingStatus.CONFIRMED,
        createdAt: now,
        updatedAt: now,
        cancelledAt: null
      } satisfies StoredBooking;
    });

    return this.toView(booking);
  }

  async listMyBookings(userId: string): Promise<BookingView[]> {
    const bookings = await this.bookings.findByUserId(userId);
    return bookings.map((booking) => this.toView(booking));
  }

  async getBooking(actor: Actor, bookingId: string): Promise<BookingView> {
    const booking = await this.bookings.findById(bookingId);

    if (!booking || !this.canView(actor, booking)) {
      throw new HttpError("Booking not found.", 404);
    }

    return this.toView(booking);
  }

  async cancelBooking(actor: Actor, bookingId: string): Promise<BookingView> {
    const booking = await this.bookings.findById(bookingId);

    if (!booking || !this.canView(actor, booking)) {
      throw new HttpError("Booking not found.", 404);
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new HttpError("That booking has already been cancelled.", 409);
    }

    if (booking.status === BookingStatus.COMPLETED) {
      throw new HttpError("A completed stay cannot be cancelled.", 409);
    }

    const now = new Date().toISOString();
    const cancelled = await this.bookings.update({
      ...booking,
      status: BookingStatus.CANCELLED,
      cancelledAt: now,
      updatedAt: now
    });

    return this.toView(cancelled);
  }

  /** Bookings made against one hotel, for the admin that owns it. */
  async listHotelBookings(actor: Actor, hotelId: string): Promise<BookingView[]> {
    const hotel = await this.hotels.findHotelById(hotelId);

    if (!hotel) {
      throw new HttpError("Hotel not found.", 404);
    }

    if (hotel.ownerId !== actor.id && actor.role !== UserRole.SUPER_ADMIN) {
      throw new HttpError("You do not have permission to view these bookings.", 403);
    }

    const bookings = await this.bookings.findByHotelId(hotel.id);
    return bookings.map((booking) => this.toView(booking));
  }

  /** Every booking across the hotels an admin owns, newest first. */
  async listOwnerBookings(actor: Actor): Promise<BookingView[]> {
    if (actor.role === UserRole.SUPER_ADMIN) {
      const all = await this.bookings.listAll();
      return [...all]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((booking) => this.toView(booking));
    }

    const bookings = await this.bookings.findByOwnerId(actor.id);
    return bookings.map((booking) => this.toView(booking));
  }

  private canView(actor: Actor, booking: StoredBooking): boolean {
    return (
      booking.userId === actor.id ||
      booking.hotelOwnerId === actor.id ||
      actor.role === UserRole.SUPER_ADMIN
    );
  }

  private toView(booking: StoredBooking): BookingView {
    const { hotelOwnerId: _hotelOwnerId, ...view } = booking;
    return view;
  }

  /** Six-digit EX- code, re-rolled on the rare collision with an existing booking. */
  private nextReference(existing: StoredBooking[]): string {
    const taken = new Set(existing.map((booking) => booking.reference));

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const reference = `EX-${randomInt(100000, 1000000)}`;

      if (!taken.has(reference)) {
        return reference;
      }
    }

    return `EX-${Date.now().toString().slice(-6)}`;
  }

  private validateId(value: unknown, label: string): string {
    const id = typeof value === "string" ? value.trim() : "";

    if (!id) {
      throw new HttpError(`${label} is required.`, 400);
    }

    return id;
  }

  private validateInteger(value: unknown, label: string, min: number, max: number): number {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
      throw new HttpError(`${label} must be a whole number between ${min} and ${max}.`, 400);
    }

    return parsed;
  }

  private validatePaymentMethod(value: unknown): string {
    if (value === undefined || value === null || value === "") {
      return DEFAULT_PAYMENT_METHOD;
    }

    if (typeof value !== "string" || value.trim().length > 60) {
      throw new HttpError("Payment method must be text of at most 60 characters.", 400);
    }

    return value.trim();
  }
}

export const bookingService = new BookingService(hotelRepository, bookingRepository);
