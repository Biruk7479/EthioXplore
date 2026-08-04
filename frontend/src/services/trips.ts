import { api } from './api';
import { Itinerary, PlanPreferences, StoredTrip, TripCollections } from './types';

/**
 * Generates an itinerary from preferences. Hits the documented primary planning endpoint
 * (POST /ai/plan-trip); the response wraps the itinerary under `trip`.
 */
export async function planTrip(preferences: PlanPreferences): Promise<Itinerary> {
  const { data } = await api.post<{ trip: Itinerary }>('/ai/plan-trip', preferences);
  return data.trip;
}

/** The traveller's saved trips, already grouped into active / saved / past. */
export async function listTrips(): Promise<TripCollections> {
  const { data } = await api.get<TripCollections>('/trips');
  return data;
}

export async function getTrip(tripId: string): Promise<StoredTrip> {
  const { data } = await api.get<{ trip: StoredTrip }>(`/trips/${tripId}`);
  return data.trip;
}

/** Saves a plan the client already holds, so it shows up under My Trips. */
export async function saveTrip(itinerary: Itinerary, title?: string): Promise<StoredTrip> {
  const { data } = await api.post<{ trip: StoredTrip }>('/trips', { itinerary, title });
  return data.trip;
}

export async function deleteTrip(tripId: string): Promise<void> {
  await api.delete(`/trips/${tripId}`);
}

export async function startTrip(tripId: string): Promise<StoredTrip> {
  const { data } = await api.post<{ trip: StoredTrip }>(`/trips/${tripId}/start`);
  return data.trip;
}

/** Ticks an activity off the day plan; the API records when it was visited. */
export async function checkInActivity(tripId: string, activityId: string): Promise<StoredTrip> {
  const { data } = await api.post<{ trip: StoredTrip }>(
    `/trips/${tripId}/activities/${activityId}/check-in`,
  );
  return data.trip;
}
