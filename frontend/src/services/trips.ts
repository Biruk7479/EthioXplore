import { api } from './api';
import { Itinerary, PlanPreferences } from './types';

/**
 * Generates an itinerary from preferences. Hits the documented primary planning endpoint
 * (POST /ai/plan-trip); the response wraps the itinerary under `trip`.
 */
export async function planTrip(preferences: PlanPreferences): Promise<Itinerary> {
  const { data } = await api.post<{ trip: Itinerary }>('/ai/plan-trip', preferences);
  return data.trip;
}
