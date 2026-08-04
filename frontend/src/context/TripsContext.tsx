/**
 * Saved trips and the AI plan, backed by the API.
 *
 * The trip screens keep working with the friendly `Trip` shape (day labels, activity subtitles);
 * this provider is the only place that knows about the planner's payload, trip statuses and the
 * check-in endpoint.
 */

import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import {
  checkInActivity,
  listTrips,
  planTrip,
  saveTrip,
  startTrip,
} from '../services/trips';
import { Itinerary, PlanPreferences, StoredDay, StoredTrip } from '../services/types';
import { useSession } from '../store/session';
import { formatEventDate, formatShortDate } from '../utils/stay';

export type DayActivity = {
  id: string;
  time: string;
  title: string;
  subtitle?: string;
  done?: boolean;
};

export type TripDay = {
  date: string;
  label: string;
  activities: DayActivity[];
  whatToExpect?: string;
  toDo?: string[];
  usefulInfo?: string;
  location?: string;
  nextItem?: { title: string; time: string };
};

export type Trip = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  status: 'upcoming' | 'past' | 'saved';
  days: number;
  dateRange: string;
  itinerary: TripDay[];
  totalCost?: number;
  totalTime?: string;
  /** False for a plan that has only been generated, not stored yet. */
  isSaved?: boolean;
};

export type PlanRequest = {
  destinations: string[];
  dateRange: string;
  who: string;
  interests: string[];
};

type TripsContextType = {
  trips: Trip[];
  aiPlan: Trip | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  generatePlan: (request: PlanRequest) => Promise<Trip>;
  saveAIPlan: () => Promise<Trip | null>;
  setAIPlan: (plan: Trip | null) => void;
  markActivityDone: (tripId: string, dayIndex: number, activityId: string) => Promise<void>;
};

const TripsContext = createContext<TripsContextType | null>(null);

const TRIP_IMAGES = [
  'https://images.unsplash.com/photo-1523805009345-7448845a9e53?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
];

const TRAVELLER_COUNT: Record<string, number> = { Solo: 1, Couple: 2, Family: 4 };
const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

const slugify = (value: string): string => value.trim().toLowerCase().replace(/\s+/g, '-');

/**
 * Reads a free-text range like "May 15 – May 21, 2026" into a start date and a night count.
 * Anything it cannot parse falls back to a week starting tomorrow, which is what the planner
 * needs to produce something useful.
 */
const parseDateRange = (range: string): { startDate: string | null; duration: number } => {
  const year = Number(range.match(/\b(20\d{2})\b/)?.[1]) || new Date().getFullYear();
  const parts = [...range.matchAll(/([A-Za-z]{3,})\s+(\d{1,2})/g)];

  const toDate = (monthName: string, day: number): Date | null => {
    const month = MONTHS.findIndex((name) => name.startsWith(monthName.toLowerCase().slice(0, 3)));
    return month === -1 ? null : new Date(Date.UTC(year, month, day));
  };

  if (parts.length >= 2) {
    const start = toDate(parts[0][1], Number(parts[0][2]));
    const end = toDate(parts[1][1], Number(parts[1][2]));

    if (start && end && end.getTime() >= start.getTime()) {
      const nights = Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
      return { startDate: start.toISOString().slice(0, 10), duration: Math.max(1, nights + 1) };
    }
  }

  return { startDate: null, duration: 7 };
};

const dayLabel = (day: StoredDay, total: number): string =>
  `Day ${day.day} of ${total}${day.city ? ` · ${day.city}` : ''}`;

const toTripDays = (days: StoredDay[], total: number): TripDay[] =>
  days.map((day) => ({
    date: day.date ? formatShortDate(day.date) : `Day ${day.day}`,
    label: dayLabel(day, total),
    activities: day.activities.map((activity) => ({
      id: activity.id,
      time: activity.time,
      title: activity.title,
      subtitle: activity.location || activity.description,
      done: Boolean(activity.checkedInAt),
    })),
    whatToExpect: day.summary,
    toDo: day.activities.map((activity) => activity.title),
    usefulInfo: day.transferNote ?? undefined,
    location: day.city,
    nextItem: day.activities[0]
      ? { title: day.activities[0].title, time: day.activities[0].time }
      : undefined,
  }));

const rangeLabel = (days: StoredDay[]): string => {
  const first = days[0]?.date;
  const last = days[days.length - 1]?.date;
  return first && last ? `${formatEventDate(first)} – ${formatEventDate(last)}` : 'Dates not set';
};

const toTrip = (trip: StoredTrip, index: number): Trip => ({
  id: trip.id,
  title: trip.title,
  subtitle: trip.destinations.join(' · ') || 'Ethiopia',
  image: TRIP_IMAGES[index % TRIP_IMAGES.length],
  status: trip.status === 'active' ? 'upcoming' : trip.status === 'saved' ? 'saved' : 'past',
  days: trip.duration,
  dateRange: rangeLabel(trip.days),
  itinerary: toTripDays(trip.days, trip.duration),
  totalCost: trip.estimatedCost,
  totalTime: `${trip.duration} days`,
  isSaved: true,
});

/** A generated plan, which has no id or stored activities yet. */
const toPlanTrip = (itinerary: Itinerary, fallbackRange: string): Trip => ({
  id: 'ai-plan',
  title: itinerary.tripTitle,
  subtitle: itinerary.destinations.join(' · ') || 'Ethiopia',
  image: TRIP_IMAGES[0],
  status: 'saved',
  days: itinerary.duration,
  dateRange: itinerary.days[0]?.date ? rangeLabel(itinerary.days as StoredDay[]) : fallbackRange,
  itinerary: toTripDays(itinerary.days as StoredDay[], itinerary.duration),
  totalCost: itinerary.estimatedCost,
  totalTime: `${itinerary.duration} days`,
  isSaved: false,
});

export const TripsProvider = ({ children }: { children: ReactNode }) => {
  const user = useSession((state) => state.user);

  const [trips, setTrips] = useState<Trip[]>([]);
  const [aiPlan, setAIPlan] = useState<Trip | null>(null);
  const [planItinerary, setPlanItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!user) {
      setTrips([]);
      return;
    }

    setError('');
    try {
      const collections = await listTrips();
      const all = [...collections.active, ...collections.saved, ...collections.past];
      setTrips(all.map(toTrip));
    } catch {
      setError('Could not load your trips.');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    refresh().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refresh]);

  const generatePlan = async (request: PlanRequest): Promise<Trip> => {
    const { startDate, duration } = parseDateRange(request.dateRange);

    const preferences: PlanPreferences = {
      duration,
      // The planner needs a budget; this is the per-traveller default the UI does not ask for.
      budget: 1500,
      interests: request.interests.map((interest) => interest.toLowerCase()),
      destinations: request.destinations.map(slugify),
      pace: 'balanced',
      travelers: TRAVELLER_COUNT[request.who] ?? 2,
      startDate,
    };

    const itinerary = await planTrip(preferences);
    const plan = toPlanTrip(itinerary, request.dateRange);

    setPlanItinerary(itinerary);
    setAIPlan(plan);

    return plan;
  };

  const saveAIPlan = async (): Promise<Trip | null> => {
    if (!planItinerary) {
      return null;
    }

    const stored = await saveTrip(planItinerary);
    await refresh();

    const saved = toTrip(stored, 0);
    setAIPlan(saved);
    return saved;
  };

  const markActivityDone = async (tripId: string, dayIndex: number, activityId: string) => {
    const trip = trips.find((entry) => entry.id === tripId);

    // A plan that has not been saved has nothing on the server to tick off yet.
    if (!trip) {
      setAIPlan((current) =>
        current
          ? {
              ...current,
              itinerary: current.itinerary.map((day, index) =>
                index !== dayIndex
                  ? day
                  : {
                      ...day,
                      activities: day.activities.map((activity) =>
                        activity.id === activityId ? { ...activity, done: !activity.done } : activity,
                      ),
                    },
              ),
            }
          : current,
      );
      return;
    }

    try {
      // Check-ins only count on a running trip, so a saved trip is started first.
      if (trip.status === 'saved') {
        await startTrip(tripId);
      }

      await checkInActivity(tripId, activityId);
      await refresh();
    } catch {
      setError('Could not update that activity.');
    }
  };

  return (
    <TripsContext.Provider
      value={{
        trips,
        aiPlan,
        loading,
        error,
        refresh,
        generatePlan,
        saveAIPlan,
        setAIPlan,
        markActivityDone,
      }}
    >
      {children}
    </TripsContext.Provider>
  );
};

export const useTrips = () => {
  const ctx = useContext(TripsContext);
  if (!ctx) throw new Error('useTrips must be used within TripsProvider');
  return ctx;
};
