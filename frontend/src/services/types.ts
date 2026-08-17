export type UserRole = 'user' | 'admin' | 'super_admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  bio: string;
  location: string;
  phone: string;
  avatarUrl: string | null;
}

export interface ProfileInput {
  name?: string;
  bio?: string;
  location?: string;
  phone?: string;
  avatarUrl?: string | null;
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
  /** Cheapest room the hotel sells, or null when it has none on sale. */
  pricePerNight: number | null;
  roomTypes: number;
  /** Whether anything can actually be booked for the dates and party searched. */
  hasAvailability: boolean;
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

/* ── Events & tickets ──────────────────────────────────────────────────── */

/** An event as the API returns it. The screens use the friendlier `EventItem` shape. */
export interface ApiEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  city: string;
  /** YYYY-MM-DD. */
  date: string;
  time: string;
  price: number;
  capacity: number;
  category: string;
  organizerName: string;
  imageUrl: string | null;
  currency: string;
  isPublished: boolean;
  booked: number;
  spotsLeft: number;
  isSoldOut: boolean;
}

export interface EventBooking {
  id: string;
  reference: string;
  eventId: string;
  userId: string;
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
  currency: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
}

export interface EventInput {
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

export interface EventSearchParams {
  category?: string;
  city?: string;
  search?: string;
  upcoming?: boolean;
}

/* ── Saved trips ───────────────────────────────────────────────────────── */

export interface StoredActivity extends PlannedActivity {
  checkedInAt: string | null;
}

export interface StoredDay extends Omit<PlannedDay, 'activities'> {
  activities: StoredActivity[];
}

export type TripStatus = 'saved' | 'active' | 'completed' | 'cancelled';

export interface StoredTrip {
  id: string;
  title: string;
  status: TripStatus;
  source: string;
  duration: number;
  destinations: string[];
  days: StoredDay[];
  estimatedCost: number;
  costBreakdown: TripCostBreakdown;
  planningNotes: string[];
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  preferences: PlanPreferences;
}

/** GET /trips groups a traveller's trips the way the My Trips tabs need them. */
export interface TripCollections {
  active: StoredTrip[];
  saved: StoredTrip[];
  past: StoredTrip[];
}
