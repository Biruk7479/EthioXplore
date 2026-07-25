import { randomUUID } from "crypto";

import { env } from "../config/env";
import { resolveDestination } from "../data/destinations";
import {
  GeneratedItinerary,
  StoredActivity,
  StoredDay,
  StoredTrip,
  TimelineEntry,
  TripPace,
  TripPreferences,
  TripSource,
  TripStatus,
  TripTimeline
} from "../models/trip.model";
import { HttpError } from "../utils/http-error";
import { ItineraryEngine, itineraryPlanner } from "./itinerary-planner.service";
import { ItineraryValidationError, sanitizeItinerary } from "./itinerary-validator";
import { TripRepository } from "./trip.repository";

const MAX_DURATION_DAYS = 30;
const MAX_INTERESTS = 12;
const MAX_DESTINATIONS = 6;
const MAX_TRAVELERS = 20;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const PAST_STATUSES = [TripStatus.COMPLETED, TripStatus.CANCELLED];

const ALLOWED_TRANSITIONS: Record<TripStatus, TripStatus[]> = {
  [TripStatus.SAVED]: [TripStatus.ACTIVE, TripStatus.CANCELLED],
  [TripStatus.ACTIVE]: [TripStatus.COMPLETED, TripStatus.CANCELLED],
  [TripStatus.COMPLETED]: [],
  [TripStatus.CANCELLED]: []
};

export interface RecommendationPreset {
  id: string;
  title: string;
  tagline: string;
  preferences: TripPreferences;
}

const RECOMMENDATION_PRESETS: RecommendationPreset[] = [
  {
    id: "addis-48-hours",
    title: "48 hours in Addis Ababa",
    tagline: "For a layover or a conference gap: museums, coffee and one long dinner.",
    preferences: {
      duration: 2,
      budget: 300,
      interests: ["history", "coffee", "food", "markets"],
      destinations: [],
      pace: TripPace.BALANCED,
      travelers: 1,
      startDate: null
    }
  },
  {
    id: "historic-route",
    title: "The historic route",
    tagline: "Lalibela, Gondar and Lake Tana at a pace that leaves room to breathe.",
    preferences: {
      duration: 9,
      budget: 2000,
      interests: ["history", "religion", "architecture", "photography"],
      destinations: ["lalibela", "gondar", "bahir-dar"],
      pace: TripPace.BALANCED,
      travelers: 1,
      startDate: null
    }
  },
  {
    id: "simien-trek",
    title: "Simien highlands trek",
    tagline: "Gondar's castles, then three days on the escarpment with the geladas.",
    preferences: {
      duration: 8,
      budget: 1700,
      interests: ["trekking", "wildlife", "nature", "history"],
      destinations: ["gondar", "simien-mountains"],
      pace: TripPace.BALANCED,
      travelers: 1,
      startDate: null
    }
  },
  {
    id: "harar-coffee",
    title: "Coffee, spice and the walled city",
    tagline: "Addis coffee culture and the lanes of Harar, without a long drive.",
    preferences: {
      duration: 6,
      budget: 1100,
      interests: ["coffee", "food", "culture", "markets"],
      destinations: ["harar"],
      pace: TripPace.RELAXED,
      travelers: 1,
      startDate: null
    }
  },
  {
    id: "rift-valley-wildlife",
    title: "Rift Valley and wildlife",
    tagline: "Nechisar, Lake Chamo and the Dorze highlands from Arba Minch.",
    preferences: {
      duration: 6,
      budget: 1300,
      interests: ["wildlife", "nature", "photography", "culture"],
      destinations: ["arba-minch"],
      pace: TripPace.BALANCED,
      travelers: 1,
      startDate: null
    }
  },
  {
    id: "addis-day-trips",
    title: "Addis and the country nearby",
    tagline: "Short trip: the city plus the gorge monastery at Debre Libanos.",
    preferences: {
      duration: 4,
      budget: 600,
      interests: ["history", "nature", "religion", "food"],
      destinations: ["debre-libanos"],
      pace: TripPace.RELAXED,
      travelers: 1,
      startDate: null
    }
  }
];

export interface TripRecommendation {
  id: string;
  title: string;
  tagline: string;
  itinerary: GeneratedItinerary;
}

export interface TripCollections {
  active: StoredTrip[];
  saved: StoredTrip[];
  past: StoredTrip[];
}

interface NormalizedPreferences {
  preferences: TripPreferences;
  warnings: string[];
}

const today = (): string => new Date().toISOString().slice(0, 10);

const addDays = (isoDate: string, days: number): string => {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export class TripService {
  /** Presets are deterministic, so the feed is generated once per process rather than per request. */
  private recommendationCache: TripRecommendation[] | null = null;

  constructor(
    private readonly tripRepository: TripRepository,
    private readonly engine: ItineraryEngine
  ) {}

  /** Generates an itinerary without storing it. The traveller saves it in a separate step. */
  planTrip(body: unknown): GeneratedItinerary {
    const { preferences, warnings } = this.normalizePreferences(body);
    const generated = this.runEngine(preferences);

    return {
      ...generated,
      planningNotes: [...warnings, ...generated.planningNotes]
    };
  }

  getRecommendations(): TripRecommendation[] {
    if (!this.recommendationCache) {
      this.recommendationCache = RECOMMENDATION_PRESETS.map((preset) => ({
        id: preset.id,
        title: preset.title,
        tagline: preset.tagline,
        itinerary: this.runEngine(preset.preferences)
      }));
    }

    return this.recommendationCache;
  }

  async createTrip(userId: string, body: unknown): Promise<StoredTrip> {
    if (!this.isRecord(body)) {
      throw new HttpError("A trip payload is required.", 400);
    }

    const now = new Date().toISOString();
    let itinerary: GeneratedItinerary;
    let preferences: TripPreferences;
    let source: TripSource;

    if (typeof body.recommendationId === "string") {
      const recommendation = this.getRecommendations().find(
        (entry) => entry.id === body.recommendationId
      );

      if (!recommendation) {
        throw new HttpError("That recommendation does not exist.", 404);
      }

      const preset = RECOMMENDATION_PRESETS.find((entry) => entry.id === recommendation.id);
      itinerary = recommendation.itinerary;
      preferences = preset ? { ...preset.preferences } : this.preferencesFromItinerary(itinerary);
      source = TripSource.RECOMMENDED;
    } else if (body.itinerary !== undefined) {
      itinerary = this.sanitizeOrReject(body.itinerary);
      preferences = this.isRecord(body.preferences)
        ? this.normalizePreferences(body.preferences).preferences
        : this.preferencesFromItinerary(itinerary);
      source = TripSource.MANUAL;
    } else {
      const normalized = this.normalizePreferences(body);
      preferences = normalized.preferences;
      const generated = this.runEngine(preferences);
      itinerary = {
        ...generated,
        planningNotes: [...normalized.warnings, ...generated.planningNotes]
      };
      source = TripSource.AI;
    }

    const title =
      typeof body.title === "string" && body.title.trim().length > 0
        ? body.title.trim().slice(0, 160)
        : itinerary.tripTitle;

    const trip: StoredTrip = {
      id: randomUUID(),
      userId,
      title,
      status: TripStatus.SAVED,
      source,
      preferences,
      duration: itinerary.duration,
      destinations: itinerary.destinations,
      days: this.toStoredDays(itinerary),
      estimatedCost: itinerary.estimatedCost,
      costBreakdown: itinerary.costBreakdown,
      planningNotes: itinerary.planningNotes,
      createdAt: now,
      updatedAt: now,
      startedAt: null,
      completedAt: null
    };

    return this.tripRepository.create(trip);
  }

  async listTrips(userId: string): Promise<TripCollections> {
    const trips = await this.tripRepository.findByUserId(userId);

    return {
      active: trips.filter((trip) => trip.status === TripStatus.ACTIVE),
      saved: trips.filter((trip) => trip.status === TripStatus.SAVED),
      past: trips.filter((trip) => PAST_STATUSES.includes(trip.status))
    };
  }

  async getTrip(userId: string, tripId: string): Promise<StoredTrip> {
    const trip = await this.tripRepository.findById(tripId);

    // Someone else's trip is reported as missing rather than forbidden so the API does not
    // confirm which trip ids exist.
    if (!trip || trip.userId !== userId) {
      throw new HttpError("Trip not found.", 404);
    }

    return trip;
  }

  async updateTrip(userId: string, tripId: string, body: unknown): Promise<StoredTrip> {
    if (!this.isRecord(body)) {
      throw new HttpError("An update payload is required.", 400);
    }

    const trip = await this.getTrip(userId, tripId);
    let updated: StoredTrip = { ...trip, updatedAt: new Date().toISOString() };

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || body.title.trim().length === 0) {
        throw new HttpError("Title must be a non-empty string.", 400);
      }

      updated.title = body.title.trim().slice(0, 160);
    }

    if (body.startDate !== undefined) {
      const startDate = this.validateStartDate(body.startDate);
      updated.preferences = { ...updated.preferences, startDate };
      updated.days = this.applyDates(updated.days, startDate);
    }

    if (body.status !== undefined) {
      updated = this.applyStatusChange(updated, this.validateStatus(body.status));
    }

    return this.tripRepository.update(updated);
  }

  async deleteTrip(userId: string, tripId: string): Promise<void> {
    const trip = await this.getTrip(userId, tripId);
    await this.tripRepository.delete(trip.id);
  }

  async startTrip(userId: string, tripId: string): Promise<StoredTrip> {
    const trip = await this.getTrip(userId, tripId);
    const active = await this.tripRepository.findByUserId(userId);

    if (
      active.some((candidate) => candidate.status === TripStatus.ACTIVE && candidate.id !== trip.id)
    ) {
      throw new HttpError(
        "Another trip is already running. Complete it before starting this one.",
        409
      );
    }

    const updated = this.applyStatusChange(
      { ...trip, updatedAt: new Date().toISOString() },
      TripStatus.ACTIVE
    );
    return this.tripRepository.update(updated);
  }

  async completeTrip(userId: string, tripId: string): Promise<StoredTrip> {
    const trip = await this.getTrip(userId, tripId);
    const updated = this.applyStatusChange(
      { ...trip, updatedAt: new Date().toISOString() },
      TripStatus.COMPLETED
    );
    return this.tripRepository.update(updated);
  }

  /**
   * Marks an activity as visited. Repeating a check-in is not an error: mobile clients retry
   * on flaky connections and the first timestamp is the one that matters.
   */
  async checkIn(userId: string, tripId: string, activityId: string): Promise<StoredTrip> {
    const trip = await this.getTrip(userId, tripId);

    if (trip.status !== TripStatus.ACTIVE) {
      throw new HttpError("Start the trip before checking in to an activity.", 409);
    }

    const activity = trip.days
      .flatMap((day) => day.activities)
      .find((entry) => entry.id === activityId);

    if (!activity) {
      throw new HttpError("Activity not found on this trip.", 404);
    }

    if (activity.checkedInAt) {
      return trip;
    }

    const checkedInAt = new Date().toISOString();
    const updated: StoredTrip = {
      ...trip,
      updatedAt: checkedInAt,
      days: trip.days.map((day) => ({
        ...day,
        activities: day.activities.map((entry) =>
          entry.id === activityId ? { ...entry, checkedInAt } : entry
        )
      }))
    };

    return this.tripRepository.update(updated);
  }

  async getTimeline(userId: string, tripId: string): Promise<TripTimeline> {
    const trip = await this.getTrip(userId, tripId);
    const currentDay = this.resolveCurrentDay(trip);

    const entries: TimelineEntry[] = [];
    let markedCurrent = false;

    for (const day of trip.days) {
      for (const activity of day.activities) {
        const isDone = activity.checkedInAt !== null;
        const isCurrent =
          !isDone &&
          !markedCurrent &&
          currentDay !== null &&
          day.day <= currentDay &&
          trip.status === TripStatus.ACTIVE;

        if (isCurrent) {
          markedCurrent = true;
        }

        entries.push({
          day: day.day,
          date: day.date,
          city: day.city,
          activity,
          status: isDone ? "done" : isCurrent ? "current" : "upcoming"
        });
      }
    }

    return {
      tripId: trip.id,
      status: trip.status,
      startedAt: trip.startedAt,
      currentDay,
      completedActivities: entries.filter((entry) => entry.status === "done").length,
      totalActivities: entries.length,
      entries
    };
  }

  private runEngine(preferences: TripPreferences): GeneratedItinerary {
    let generated: GeneratedItinerary;

    try {
      generated = this.engine.generate(preferences);
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }

      throw new HttpError(
        "The itinerary planner could not build a trip from those preferences.",
        502
      );
    }

    try {
      // The engine is downstream of this service, so its output is checked like any other
      // untrusted input before it can reach a traveller or storage.
      return sanitizeItinerary(generated);
    } catch (error) {
      if (error instanceof ItineraryValidationError) {
        throw new HttpError("The itinerary planner returned a plan that failed validation.", 502);
      }

      throw error;
    }
  }

  private sanitizeOrReject(value: unknown): GeneratedItinerary {
    try {
      return sanitizeItinerary(value);
    } catch (error) {
      if (error instanceof ItineraryValidationError) {
        throw new HttpError(error.message, 400);
      }

      throw error;
    }
  }

  private normalizePreferences(body: unknown): NormalizedPreferences {
    if (!this.isRecord(body)) {
      throw new HttpError("Trip preferences are required.", 400);
    }

    const warnings: string[] = [];
    const duration = body.duration;

    if (
      typeof duration !== "number" ||
      !Number.isInteger(duration) ||
      duration < 1 ||
      duration > MAX_DURATION_DAYS
    ) {
      throw new HttpError(
        `Duration must be a whole number of days between 1 and ${MAX_DURATION_DAYS}.`,
        400
      );
    }

    const budget = body.budget;

    if (typeof budget !== "number" || !Number.isFinite(budget) || budget <= 0) {
      throw new HttpError("Budget must be a positive number in USD.", 400);
    }

    const interests = this.normalizeInterests(body.interests);
    const { destinations, unknownDestinations } = this.normalizeDestinations(body.destinations);

    if (unknownDestinations.length > 0) {
      warnings.push(
        `We do not cover ${unknownDestinations.join(", ")} yet, so ${unknownDestinations.length === 1 ? "it was" : "they were"} left out of this plan.`
      );
    }

    return {
      preferences: {
        duration,
        budget,
        interests,
        destinations,
        pace: this.normalizePace(body.pace),
        travelers: this.normalizeTravelers(body.travelers),
        startDate: body.startDate === undefined ? null : this.validateStartDate(body.startDate)
      },
      warnings
    };
  }

  private normalizeInterests(value: unknown): string[] {
    if (value === undefined || value === null) {
      return [];
    }

    if (!Array.isArray(value)) {
      throw new HttpError("Interests must be an array of strings.", 400);
    }

    const interests = value
      .filter((entry): entry is string => typeof entry === "string")
      .map((entry) => entry.trim().toLowerCase())
      .filter((entry) => entry.length > 0 && entry.length <= 40);

    return [...new Set(interests)].slice(0, MAX_INTERESTS);
  }

  private normalizeDestinations(value: unknown): {
    destinations: string[];
    unknownDestinations: string[];
  } {
    if (value === undefined || value === null) {
      return { destinations: [], unknownDestinations: [] };
    }

    if (!Array.isArray(value)) {
      throw new HttpError("Destinations must be an array of place names.", 400);
    }

    const destinations: string[] = [];
    const unknownDestinations: string[] = [];

    for (const entry of value.slice(0, MAX_DESTINATIONS)) {
      if (typeof entry !== "string" || entry.trim().length === 0) {
        continue;
      }

      const resolved = resolveDestination(entry);

      if (!resolved) {
        unknownDestinations.push(entry.trim().slice(0, 60));
        continue;
      }

      if (!destinations.includes(resolved.id)) {
        destinations.push(resolved.id);
      }
    }

    return { destinations, unknownDestinations };
  }

  private normalizePace(value: unknown): TripPace {
    if (value === undefined || value === null) {
      return TripPace.BALANCED;
    }

    const pace = Object.values(TripPace).find((candidate) => candidate === value);

    if (!pace) {
      throw new HttpError(`Pace must be one of ${Object.values(TripPace).join(", ")}.`, 400);
    }

    return pace;
  }

  private normalizeTravelers(value: unknown): number {
    if (value === undefined || value === null) {
      return 1;
    }

    if (
      typeof value !== "number" ||
      !Number.isInteger(value) ||
      value < 1 ||
      value > MAX_TRAVELERS
    ) {
      throw new HttpError(`Travellers must be a whole number between 1 and ${MAX_TRAVELERS}.`, 400);
    }

    return value;
  }

  private validateStartDate(value: unknown): string | null {
    if (value === null) {
      return null;
    }

    if (typeof value !== "string" || !DATE_PATTERN.test(value.trim())) {
      throw new HttpError("Start date must use YYYY-MM-DD format.", 400);
    }

    const startDate = value.trim();
    const parsed = new Date(`${startDate}T00:00:00.000Z`);

    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== startDate) {
      throw new HttpError("Start date is not a real calendar date.", 400);
    }

    return startDate;
  }

  private validateStatus(value: unknown): TripStatus {
    const status = Object.values(TripStatus).find((candidate) => candidate === value);

    if (!status) {
      throw new HttpError(`Status must be one of ${Object.values(TripStatus).join(", ")}.`, 400);
    }

    return status;
  }

  private applyStatusChange(trip: StoredTrip, status: TripStatus): StoredTrip {
    if (trip.status === status) {
      return trip;
    }

    if (!ALLOWED_TRANSITIONS[trip.status].includes(status)) {
      throw new HttpError(`A ${trip.status} trip cannot move to ${status}.`, 409);
    }

    const updated: StoredTrip = { ...trip, status };

    if (status === TripStatus.ACTIVE) {
      updated.startedAt = new Date().toISOString();

      // Live mode needs real dates on every day, so an undated plan starts today.
      if (!updated.days.some((day) => day.date)) {
        const startDate = updated.preferences.startDate ?? today();
        updated.preferences = { ...updated.preferences, startDate };
        updated.days = this.applyDates(updated.days, startDate);
      }
    }

    if (status === TripStatus.COMPLETED || status === TripStatus.CANCELLED) {
      updated.completedAt = new Date().toISOString();
    }

    return updated;
  }

  private applyDates(days: StoredDay[], startDate: string | null): StoredDay[] {
    return days.map((day, index) => ({
      ...day,
      date: startDate ? addDays(startDate, index) : null
    }));
  }

  private resolveCurrentDay(trip: StoredTrip): number | null {
    if (trip.status !== TripStatus.ACTIVE || !trip.startedAt) {
      return null;
    }

    const startedAt = new Date(trip.startedAt).getTime();
    const elapsedDays = Math.floor((Date.now() - startedAt) / (24 * 60 * 60 * 1000));

    return Math.min(Math.max(elapsedDays + 1, 1), trip.duration);
  }

  private toStoredDays(itinerary: GeneratedItinerary): StoredDay[] {
    return itinerary.days.map((day) => ({
      ...day,
      activities: day.activities.map<StoredActivity>((activity) => ({
        ...activity,
        checkedInAt: null
      }))
    }));
  }

  private preferencesFromItinerary(itinerary: GeneratedItinerary): TripPreferences {
    const destinations = itinerary.destinations
      .map((name) => resolveDestination(name)?.id)
      .filter((id): id is string => Boolean(id));

    return {
      duration: itinerary.duration,
      budget: itinerary.estimatedCost,
      interests: [],
      destinations,
      pace: TripPace.BALANCED,
      travelers: 1,
      startDate: itinerary.days[0]?.date ?? null
    };
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
}

const tripRepository = new TripRepository(env.tripDataFile);

export const tripService = new TripService(tripRepository, itineraryPlanner);
