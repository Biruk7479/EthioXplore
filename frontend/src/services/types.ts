export type UserRole = 'user' | 'admin' | 'super_admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  tokenType: string;
  expiresAt: string;
}

export type TripPace = 'relaxed' | 'balanced' | 'packed';

export interface PlanPreferences {
  duration: number;
  budget: number;
  interests: string[];
  destinations: string[];
  pace: TripPace;
  travelers: number;
  startDate?: string | null;
}

export interface PlannedActivity {
  id: string;
  poiId: string | null;
  time: string;
  title: string;
  description: string;
  location: string;
  category: string;
  durationMinutes: number;
  estimatedCost: number;
}

export interface PlannedDay {
  day: number;
  date: string | null;
  city: string;
  summary: string;
  transferNote: string | null;
  activities: PlannedActivity[];
  estimatedCost: number;
}

export interface TripCostBreakdown {
  activities: number;
  lodging: number;
  transport: number;
  total: number;
  currency: string;
  perTraveler: boolean;
}

export interface Itinerary {
  tripTitle: string;
  duration: number;
  destinations: string[];
  days: PlannedDay[];
  estimatedCost: number;
  costBreakdown: TripCostBreakdown;
  planningNotes: string[];
}

/* ── Hotels & bookings ─────────────────────────────────────────────────── */

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  description: string;
  bedType: string;
  maxGuests: number;
  pricePerNight: number;
  amenities: string[];
  imageUrl: string | null;
  currency: string;
  quantity: number;
  /** Rooms of this type left for the dates that were searched. */
  roomsAvailable: number;
  /** Whether the owner has the room on sale at all, regardless of dates. */
  isActive: boolean;
  isAvailable: boolean;
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  address: string;
  description: string;
  rating: number;
  amenities: string[];
  imageUrl: string | null;
  currency: string;
  /** Cheapest bookable room, or null when nothing is available. */
  pricePerNight: number | null;
  roomTypes: number;
  isPublished: boolean;
}

export interface HotelDetail extends Hotel {
  rooms: Room[];
}

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';

export interface Booking {
  id: string;
  reference: string;
  userId: string;
  guestName: string;
  guestEmail: string;
  hotelId: string;
  hotelName: string;
  hotelCity: string;
  hotelAddress: string;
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
  currency: string;
  paymentMethod: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
}

/** Stay the traveller is shopping for; carried between the hotel screens. */
export interface StaySearch {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
}

export interface HotelSearchParams extends Partial<StaySearch> {
  search?: string;
  maxPrice?: number;
  minRating?: number;
  sort?: 'price' | 'rating' | 'name';
}

export interface HotelInput {
  name: string;
  city: string;
  address: string;
  description?: string;
  rating?: number;
  amenities?: string[];
  imageUrl?: string | null;
  isPublished?: boolean;
}

export interface RoomInput {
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

export interface CreateBookingInput {
  hotelId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms?: number;
  paymentMethod?: string;
}
