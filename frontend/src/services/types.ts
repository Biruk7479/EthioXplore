export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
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
