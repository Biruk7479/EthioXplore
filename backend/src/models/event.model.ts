/**
 * Events and ticket bookings.
 *
 * An event belongs to the admin account that created it — its organizer. Only that account, or a
 * super admin, can edit it or read its bookings. Capacity works like room quantity on the hotel
 * side: tickets are counted against it and the event sells out.
 */

export interface StoredEvent {
  id: string;
  organizerId: string;
  title: string;
  description: string;
  /** Free text as travellers read it, e.g. "Fendika Cultural Center, Addis". */
  location: string;
  city: string;
  /** Calendar day of the event, YYYY-MM-DD. */
  date: string;
  /** Start time as the organizer wrote it, e.g. "08:00 AM". */
  time: string;
  price: number;
  capacity: number;
  category: string;
  organizerName: string;
  imageUrl: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum EventBookingStatus {
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled"
}

export interface StoredEventBooking {
  id: string;
  reference: string;
  eventId: string;
  organizerId: string;
  userId: string;
  /** Event details are copied on so the ticket still reads correctly if the event changes. */
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  eventImageUrl: string | null;
  guestName: string;
  guestEmail: string;
  tickets: number;
  pricePerTicket: number;
  totalPrice: number;
  currency: "ETB";
  status: EventBookingStatus;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
}

/** An event as it is returned by the API, with live ticket counts. */
export interface EventView {
  id: string;
  title: string;
  description: string;
  location: string;
  city: string;
  date: string;
  time: string;
  price: number;
  capacity: number;
  category: string;
  organizerName: string;
  imageUrl: string | null;
  currency: "ETB";
  isPublished: boolean;
  booked: number;
  spotsLeft: number;
  isSoldOut: boolean;
}

export type EventBookingView = Omit<StoredEventBooking, "organizerId">;

export interface CreateEventInput {
  title: string;
  description?: string;
  location: string;
  city?: string;
  date: string;
  time?: string;
  price: number;
  capacity: number;
  category?: string;
  organizerName?: string;
  imageUrl?: string | null;
  isPublished?: boolean;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface EventSearchQuery {
  category?: string;
  city?: string;
  search?: string;
  /** Set to false to include events whose date has already passed. */
  upcoming?: boolean;
}

export interface CreateEventBookingInput {
  tickets: number;
  guestName?: string;
  guestEmail?: string;
}
