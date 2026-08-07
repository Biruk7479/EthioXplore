/**
 * Hotels, rooms and bookings.
 *
 * A hotel always belongs to one admin account (`ownerId`) — that account is the only one, other
 * than a super admin, allowed to edit the hotel, its rooms, or read its bookings. Travellers only
 * ever see published hotels and active rooms.
 */

export interface StoredRoom {
  id: string;
  hotelId: string;
  name: string;
  description: string;
  bedType: string;
  maxGuests: number;
  pricePerNight: number;
  /** How many identical rooms of this type the hotel has; availability is counted against it. */
  quantity: number;
  amenities: string[];
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoredHotel {
  id: string;
  ownerId: string;
  name: string;
  city: string;
  address: string;
  description: string;
  rating: number;
  amenities: string[];
  imageUrl: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum BookingStatus {
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  COMPLETED = "completed"
}

export interface StoredBooking {
  id: string;
  /** Human-facing code shown on the confirmation screen, e.g. EX-785632. */
  reference: string;
  userId: string;
  guestName: string;
  guestEmail: string;
  hotelId: string;
  /** Hotel and room details are copied onto the booking so it still reads correctly if they change. */
  hotelName: string;
  hotelCity: string;
  hotelAddress: string;
  hotelOwnerId: string;
  roomId: string;
  roomName: string;
  roomBedType: string;
  roomImageUrl: string | null;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  rooms: number;
  pricePerNight: number;
  totalPrice: number;
  currency: "ETB";
  paymentMethod: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
}

/** A room as travellers see it: no owner-only fields, plus how many are left for their dates. */
export interface RoomView {
  id: string;
  hotelId: string;
  name: string;
  description: string;
  bedType: string;
  maxGuests: number;
  pricePerNight: number;
  amenities: string[];
  imageUrl: string | null;
  currency: "ETB";
  quantity: number;
  roomsAvailable: number;
  /** Whether the owner has the room on sale at all, regardless of dates. */
  isActive: boolean;
  isAvailable: boolean;
}

export interface HotelView {
  id: string;
  name: string;
  city: string;
  address: string;
  description: string;
  rating: number;
  amenities: string[];
  imageUrl: string | null;
  currency: "ETB";
  /** Cheapest room the hotel sells, which is the "ETB x/night" figure on the hotel card. */
  pricePerNight: number | null;
  roomTypes: number;
  /** Whether any room can actually be booked for the dates and party that were searched. */
  hasAvailability: boolean;
  isPublished: boolean;
}

export interface HotelDetailView extends HotelView {
  rooms: RoomView[];
}

export interface CreateHotelInput {
  name: string;
  city: string;
  address: string;
  description?: string;
  rating?: number;
  amenities?: string[];
  imageUrl?: string | null;
  isPublished?: boolean;
}

export type UpdateHotelInput = Partial<CreateHotelInput>;

export interface CreateRoomInput {
  name: string;
  description?: string;
  bedType: string;
  maxGuests: number;
  pricePerNight: number;
  quantity?: number;
  amenities?: string[];
  imageUrl?: string | null;
  isActive?: boolean;
}

export type UpdateRoomInput = Partial<CreateRoomInput>;

export interface HotelSearchQuery {
  city?: string;
  search?: string;
  maxPrice?: number;
  minRating?: number;
  guests?: number;
  checkIn?: string;
  checkOut?: string;
  sort?: "price" | "rating" | "name";
}

export interface CreateBookingInput {
  hotelId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms?: number;
  paymentMethod?: string;
}
