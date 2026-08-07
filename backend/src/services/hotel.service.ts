import { randomUUID } from "crypto";

import {
  CreateHotelInput,
  CreateRoomInput,
  HotelDetailView,
  HotelSearchQuery,
  HotelView,
  RoomView,
  StoredBooking,
  StoredHotel,
  StoredRoom,
  UpdateHotelInput,
  UpdateRoomInput
} from "../models/hotel.model";
import { UserRole } from "../models/user.model";
import { HttpError } from "../utils/http-error";
import { countBookedRooms, parseCalendarDate } from "./availability";
import { BookingRepository } from "./booking.repository";
import { HotelRepository } from "./hotel.repository";
import { bookingRepository, hotelRepository } from "./hotel-store";

export interface Actor {
  id: string;
  role: UserRole;
}

export interface StayFilter {
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

const MAX_AMENITIES = 15;
const MAX_ROOM_QUANTITY = 200;
const MAX_GUESTS_PER_ROOM = 12;
const MAX_PRICE = 1_000_000;

export class HotelService {
  constructor(
    private readonly hotels: HotelRepository,
    private readonly bookings: BookingRepository
  ) {}

  // ── Traveller side ────────────────────────────────────────────────────────

  async listHotels(query: HotelSearchQuery = {}): Promise<HotelView[]> {
    const stay = this.parseStayFilter(query);
    const [hotels, rooms, bookings] = await Promise.all([
      this.hotels.listHotels(),
      this.hotels.listRooms(),
      this.bookings.listAll()
    ]);

    const search = query.search?.trim().toLowerCase();
    const city = query.city?.trim().toLowerCase();

    const views = hotels
      .filter((hotel) => hotel.isPublished)
      .map((hotel) =>
        this.toHotelView(
          hotel,
          rooms.filter((room) => room.hotelId === hotel.id && room.isActive),
          bookings,
          stay
        )
      )
      .filter((view) => {
        if (city && view.city.toLowerCase() !== city) {
          return false;
        }

        if (search) {
          const haystack = `${view.name} ${view.city} ${view.address}`.toLowerCase();
          if (!haystack.includes(search)) {
            return false;
          }
        }

        if (typeof query.minRating === "number" && view.rating < query.minRating) {
          return false;
        }

        if (typeof query.maxPrice === "number") {
          if (view.pricePerNight === null || view.pricePerNight > query.maxPrice) {
            return false;
          }
        }

        // A hotel that has published no room at all is an empty shell, so it stays out. One that
        // is merely full for the requested dates is still listed, marked as unavailable, so the
        // traveller can see it and move their dates.
        return view.roomTypes > 0;
      });

    return this.sortHotels(views, query.sort);
  }

  async getHotel(hotelId: string, stayFilter: StayFilter = {}): Promise<HotelDetailView> {
    const hotel = await this.hotels.findHotelById(hotelId);

    if (!hotel || !hotel.isPublished) {
      throw new HttpError("Hotel not found.", 404);
    }

    const stay = this.parseStayFilter(stayFilter);
    const [rooms, bookings] = await Promise.all([
      this.hotels.findRoomsByHotel(hotel.id),
      this.allBookings()
    ]);

    const activeRooms = rooms.filter((room) => room.isActive);
    const view = this.toHotelView(hotel, activeRooms, bookings, stay);

    return {
      ...view,
      rooms: activeRooms.map((room) => this.toRoomView(room, bookings, stay))
    };
  }

  async listRooms(hotelId: string, stayFilter: StayFilter = {}): Promise<RoomView[]> {
    const detail = await this.getHotel(hotelId, stayFilter);
    return detail.rooms;
  }

  // ── Admin side ────────────────────────────────────────────────────────────

  async listOwnedHotels(actor: Actor): Promise<HotelDetailView[]> {
    const hotels =
      actor.role === UserRole.SUPER_ADMIN
        ? await this.hotels.listHotels()
        : await this.hotels.findHotelsByOwner(actor.id);

    const [rooms, bookings] = await Promise.all([this.hotels.listRooms(), this.allBookings()]);

    return hotels.map((hotel) => {
      const hotelRooms = rooms.filter((room) => room.hotelId === hotel.id);

      return {
        ...this.toHotelView(hotel, hotelRooms, bookings, {}),
        rooms: hotelRooms.map((room) => this.toRoomView(room, bookings, {}))
      };
    });
  }

  async getOwnedHotel(actor: Actor, hotelId: string): Promise<HotelDetailView> {
    const hotel = await this.requireOwnedHotel(actor, hotelId);
    const [rooms, bookings] = await Promise.all([
      this.hotels.findRoomsByHotel(hotel.id),
      this.allBookings()
    ]);

    return {
      ...this.toHotelView(hotel, rooms, bookings, {}),
      rooms: rooms.map((room) => this.toRoomView(room, bookings, {}))
    };
  }

  async createHotel(actor: Actor, input: CreateHotelInput): Promise<HotelDetailView> {
    const now = new Date().toISOString();
    const hotel: StoredHotel = {
      id: randomUUID(),
      ownerId: actor.id,
      name: this.validateText(input.name, "Hotel name", 2, 80),
      city: this.validateText(input.city, "City", 2, 60),
      address: this.validateText(input.address, "Address", 2, 120),
      description: this.validateOptionalText(input.description, "Description", 500),
      rating: this.validateRating(input.rating),
      amenities: this.validateAmenities(input.amenities),
      imageUrl: this.validateImageUrl(input.imageUrl),
      isPublished: input.isPublished ?? true,
      createdAt: now,
      updatedAt: now
    };

    await this.hotels.createHotel(hotel);

    return { ...this.toHotelView(hotel, [], [], {}), rooms: [] };
  }

  async updateHotel(
    actor: Actor,
    hotelId: string,
    input: UpdateHotelInput
  ): Promise<HotelDetailView> {
    const hotel = await this.requireOwnedHotel(actor, hotelId);

    const updated: StoredHotel = {
      ...hotel,
      name:
        input.name === undefined ? hotel.name : this.validateText(input.name, "Hotel name", 2, 80),
      city: input.city === undefined ? hotel.city : this.validateText(input.city, "City", 2, 60),
      address:
        input.address === undefined
          ? hotel.address
          : this.validateText(input.address, "Address", 2, 120),
      description:
        input.description === undefined
          ? hotel.description
          : this.validateOptionalText(input.description, "Description", 500),
      rating: input.rating === undefined ? hotel.rating : this.validateRating(input.rating),
      amenities:
        input.amenities === undefined ? hotel.amenities : this.validateAmenities(input.amenities),
      imageUrl:
        input.imageUrl === undefined ? hotel.imageUrl : this.validateImageUrl(input.imageUrl),
      isPublished: input.isPublished === undefined ? hotel.isPublished : Boolean(input.isPublished),
      updatedAt: new Date().toISOString()
    };

    await this.hotels.updateHotel(updated);

    return this.getOwnedHotel(actor, updated.id);
  }

  async deleteHotel(actor: Actor, hotelId: string): Promise<void> {
    const hotel = await this.requireOwnedHotel(actor, hotelId);
    const bookings = await this.bookings.findByHotelId(hotel.id);
    const hasLiveBookings = bookings.some((booking) => booking.status === "confirmed");

    if (hasLiveBookings) {
      throw new HttpError(
        "This hotel still has confirmed bookings. Unpublish it instead of deleting it.",
        409
      );
    }

    await this.hotels.deleteHotel(hotel.id);
  }

  async createRoom(actor: Actor, hotelId: string, input: CreateRoomInput): Promise<RoomView> {
    const hotel = await this.requireOwnedHotel(actor, hotelId);
    const now = new Date().toISOString();

    const room: StoredRoom = {
      id: randomUUID(),
      hotelId: hotel.id,
      name: this.validateText(input.name, "Room name", 2, 60),
      description: this.validateOptionalText(input.description, "Description", 300),
      bedType: this.validateText(input.bedType, "Bed type", 2, 60),
      maxGuests: this.validateInteger(input.maxGuests, "Maximum guests", 1, MAX_GUESTS_PER_ROOM),
      pricePerNight: this.validatePrice(input.pricePerNight),
      quantity: this.validateInteger(input.quantity ?? 1, "Room count", 1, MAX_ROOM_QUANTITY),
      amenities: this.validateAmenities(input.amenities),
      imageUrl: this.validateImageUrl(input.imageUrl),
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now
    };

    await this.hotels.createRoom(room);

    return this.toRoomView(room, [], {});
  }

  async updateRoom(
    actor: Actor,
    hotelId: string,
    roomId: string,
    input: UpdateRoomInput
  ): Promise<RoomView> {
    const hotel = await this.requireOwnedHotel(actor, hotelId);
    const room = await this.hotels.findRoomById(roomId);

    if (!room || room.hotelId !== hotel.id) {
      throw new HttpError("Room not found.", 404);
    }

    const updated: StoredRoom = {
      ...room,
      name:
        input.name === undefined ? room.name : this.validateText(input.name, "Room name", 2, 60),
      description:
        input.description === undefined
          ? room.description
          : this.validateOptionalText(input.description, "Description", 300),
      bedType:
        input.bedType === undefined
          ? room.bedType
          : this.validateText(input.bedType, "Bed type", 2, 60),
      maxGuests:
        input.maxGuests === undefined
          ? room.maxGuests
          : this.validateInteger(input.maxGuests, "Maximum guests", 1, MAX_GUESTS_PER_ROOM),
      pricePerNight:
        input.pricePerNight === undefined
          ? room.pricePerNight
          : this.validatePrice(input.pricePerNight),
      quantity:
        input.quantity === undefined
          ? room.quantity
          : this.validateInteger(input.quantity, "Room count", 1, MAX_ROOM_QUANTITY),
      amenities:
        input.amenities === undefined ? room.amenities : this.validateAmenities(input.amenities),
      imageUrl:
        input.imageUrl === undefined ? room.imageUrl : this.validateImageUrl(input.imageUrl),
      isActive: input.isActive === undefined ? room.isActive : Boolean(input.isActive),
      updatedAt: new Date().toISOString()
    };

    await this.hotels.updateRoom(updated);

    const bookings = await this.allBookings();
    return this.toRoomView(updated, bookings, {});
  }

  async deleteRoom(actor: Actor, hotelId: string, roomId: string): Promise<void> {
    const hotel = await this.requireOwnedHotel(actor, hotelId);
    const room = await this.hotels.findRoomById(roomId);

    if (!room || room.hotelId !== hotel.id) {
      throw new HttpError("Room not found.", 404);
    }

    const roomBookings = await this.bookings.findByRoomId(room.id);
    const today = new Date().toISOString().slice(0, 10);
    const hasUpcoming = roomBookings.some(
      (booking) => booking.status === "confirmed" && booking.checkOut > today
    );

    if (hasUpcoming) {
      throw new HttpError(
        "This room has upcoming bookings. Mark it unavailable instead of deleting it.",
        409
      );
    }

    await this.hotels.deleteRoom(room.id);
  }

  /** Throws unless the actor may manage this hotel. Super admins may manage every hotel. */
  async requireOwnedHotel(actor: Actor, hotelId: string): Promise<StoredHotel> {
    const hotel = await this.hotels.findHotelById(hotelId);

    if (!hotel) {
      throw new HttpError("Hotel not found.", 404);
    }

    if (hotel.ownerId !== actor.id && actor.role !== UserRole.SUPER_ADMIN) {
      throw new HttpError("You do not have permission to manage this hotel.", 403);
    }

    return hotel;
  }

  // ── Internals ─────────────────────────────────────────────────────────────

  private async allBookings(): Promise<StoredBooking[]> {
    return this.bookings.listAll();
  }

  private parseStayFilter(filter: StayFilter): StayFilter {
    const parsed: StayFilter = {};

    if (filter.checkIn !== undefined && filter.checkIn !== null && filter.checkIn !== "") {
      parsed.checkIn = parseCalendarDate(filter.checkIn, "Check-in date");
    }

    if (filter.checkOut !== undefined && filter.checkOut !== null && filter.checkOut !== "") {
      parsed.checkOut = parseCalendarDate(filter.checkOut, "Check-out date");
    }

    if (parsed.checkIn && parsed.checkOut && parsed.checkOut <= parsed.checkIn) {
      throw new HttpError("Check-out must be at least one night after check-in.", 400);
    }

    if (typeof filter.guests === "number" && Number.isFinite(filter.guests)) {
      parsed.guests = Math.max(1, Math.floor(filter.guests));
    }

    return parsed;
  }

  private toHotelView(
    hotel: StoredHotel,
    rooms: StoredRoom[],
    bookings: StoredBooking[],
    stay: StayFilter
  ): HotelView {
    const roomViews = rooms.map((room) => this.toRoomView(room, bookings, stay));
    const onSale = roomViews.filter((room) => room.isActive);
    const bookable = roomViews.filter((room) => room.isAvailable);

    // The card always shows the cheapest room the hotel sells, even when it is full for the
    // requested dates; `hasAvailability` is what says whether it can be booked right now.
    const prices = onSale.map((room) => room.pricePerNight);

    return {
      id: hotel.id,
      name: hotel.name,
      city: hotel.city,
      address: hotel.address,
      description: hotel.description,
      rating: hotel.rating,
      amenities: hotel.amenities,
      imageUrl: hotel.imageUrl,
      currency: "ETB",
      pricePerNight: prices.length > 0 ? Math.min(...prices) : null,
      roomTypes: onSale.length,
      hasAvailability: bookable.length > 0,
      isPublished: hotel.isPublished
    };
  }

  private toRoomView(room: StoredRoom, bookings: StoredBooking[], stay: StayFilter): RoomView {
    const booked =
      stay.checkIn && stay.checkOut
        ? countBookedRooms(bookings, room.id, { checkIn: stay.checkIn, checkOut: stay.checkOut })
        : 0;

    const roomsAvailable = Math.max(0, room.quantity - booked);
    const fitsParty = stay.guests === undefined || room.maxGuests >= stay.guests;

    return {
      id: room.id,
      hotelId: room.hotelId,
      name: room.name,
      description: room.description,
      bedType: room.bedType,
      maxGuests: room.maxGuests,
      pricePerNight: room.pricePerNight,
      amenities: room.amenities,
      imageUrl: room.imageUrl,
      currency: "ETB",
      quantity: room.quantity,
      roomsAvailable,
      isActive: room.isActive,
      isAvailable: room.isActive && roomsAvailable > 0 && fitsParty
    };
  }

  private sortHotels(hotels: HotelView[], sort: HotelSearchQuery["sort"]): HotelView[] {
    const sorted = [...hotels];

    switch (sort) {
      case "price":
        return sorted.sort((a, b) => (a.pricePerNight ?? Infinity) - (b.pricePerNight ?? Infinity));
      case "rating":
        return sorted.sort((a, b) => b.rating - a.rating);
      case "name":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return sorted.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
    }
  }

  private validateText(value: unknown, label: string, min: number, max: number): string {
    const text = typeof value === "string" ? value.trim() : "";

    if (text.length < min || text.length > max) {
      throw new HttpError(`${label} must be between ${min} and ${max} characters long.`, 400);
    }

    return text;
  }

  private validateOptionalText(value: unknown, label: string, max: number): string {
    if (value === undefined || value === null) {
      return "";
    }

    if (typeof value !== "string") {
      throw new HttpError(`${label} must be text.`, 400);
    }

    const text = value.trim();

    if (text.length > max) {
      throw new HttpError(`${label} must be at most ${max} characters long.`, 400);
    }

    return text;
  }

  private validateRating(value: unknown): number {
    if (value === undefined || value === null || value === "") {
      return 0;
    }

    const rating = Number(value);

    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      throw new HttpError("Rating must be a number between 0 and 5.", 400);
    }

    return Math.round(rating * 10) / 10;
  }

  private validatePrice(value: unknown): number {
    const price = Number(value);

    if (!Number.isFinite(price) || price <= 0 || price > MAX_PRICE) {
      throw new HttpError(`Price per night must be a number between 1 and ${MAX_PRICE}.`, 400);
    }

    return Math.round(price * 100) / 100;
  }

  private validateInteger(value: unknown, label: string, min: number, max: number): number {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
      throw new HttpError(`${label} must be a whole number between ${min} and ${max}.`, 400);
    }

    return parsed;
  }

  private validateAmenities(value: unknown): string[] {
    if (value === undefined || value === null) {
      return [];
    }

    if (!Array.isArray(value)) {
      throw new HttpError("Amenities must be a list of short labels.", 400);
    }

    if (value.length > MAX_AMENITIES) {
      throw new HttpError(`A maximum of ${MAX_AMENITIES} amenities is allowed.`, 400);
    }

    return value
      .map((amenity) => (typeof amenity === "string" ? amenity.trim() : ""))
      .filter((amenity) => amenity.length > 0 && amenity.length <= 40);
  }

  private validateImageUrl(value: unknown): string | null {
    if (value === undefined || value === null || value === "") {
      return null;
    }

    if (typeof value !== "string") {
      throw new HttpError("Image URL must be text.", 400);
    }

    const url = value.trim();

    if (!/^https?:\/\/\S+$/i.test(url) || url.length > 500) {
      throw new HttpError("Image URL must be a valid http(s) link.", 400);
    }

    return url;
  }
}

export const hotelService = new HotelService(hotelRepository, bookingRepository);
