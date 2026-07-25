export enum TripStatus {
  SAVED = "saved",
  ACTIVE = "active",
  COMPLETED = "completed",
  CANCELLED = "cancelled"
}

export enum TripPace {
  RELAXED = "relaxed",
  BALANCED = "balanced",
  PACKED = "packed"
}

export enum TripSource {
  AI = "ai",
  MANUAL = "manual",
  RECOMMENDED = "recommended"
}

export interface TripPreferences {
  duration: number;
  budget: number;
  interests: string[];
  destinations: string[];
  pace: TripPace;
  travelers: number;
  startDate: string | null;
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
  currency: "USD";
  perTraveler: true;
}

/**
 * Strict engine output contract from the trip architecture document (section 7.4).
 * Anything produced by an itinerary engine must satisfy this shape before it is stored.
 */
export interface GeneratedItinerary {
  tripTitle: string;
  duration: number;
  destinations: string[];
  days: PlannedDay[];
  estimatedCost: number;
  costBreakdown: TripCostBreakdown;
  planningNotes: string[];
}

export interface StoredActivity extends PlannedActivity {
  checkedInAt: string | null;
}

export interface StoredDay extends Omit<PlannedDay, "activities"> {
  activities: StoredActivity[];
}

export interface StoredTrip {
  id: string;
  userId: string;
  title: string;
  status: TripStatus;
  source: TripSource;
  preferences: TripPreferences;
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
}

export type TimelineActivityStatus = "done" | "current" | "upcoming";

export interface TimelineEntry {
  day: number;
  date: string | null;
  city: string;
  activity: StoredActivity;
  status: TimelineActivityStatus;
}

export interface TripTimeline {
  tripId: string;
  status: TripStatus;
  startedAt: string | null;
  currentDay: number | null;
  completedActivities: number;
  totalActivities: number;
  entries: TimelineEntry[];
}
