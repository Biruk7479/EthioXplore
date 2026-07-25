import { randomUUID } from "crypto";

import {
  GeneratedItinerary,
  PlannedActivity,
  PlannedDay,
  TripCostBreakdown
} from "../models/trip.model";

export class ItineraryValidationError extends Error {
  constructor(public readonly issues: string[]) {
    super(`The itinerary failed validation: ${issues.join(" ")}`);
    this.name = "ItineraryValidationError";
  }
}

const MAX_DURATION_DAYS = 30;
const MAX_ACTIVITIES_PER_DAY = 12;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

class Collector {
  readonly issues: string[] = [];

  fail(message: string): void {
    this.issues.push(message);
  }

  requireString(value: unknown, field: string, options: { maxLength?: number } = {}): string {
    if (typeof value !== "string" || value.trim().length === 0) {
      this.fail(`${field} must be a non-empty string.`);
      return "";
    }

    const trimmed = value.trim();

    if (options.maxLength && trimmed.length > options.maxLength) {
      this.fail(`${field} must be ${options.maxLength} characters or fewer.`);
      return trimmed.slice(0, options.maxLength);
    }

    return trimmed;
  }

  requireInteger(value: unknown, field: string, min: number, max: number): number {
    if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
      this.fail(`${field} must be a whole number between ${min} and ${max}.`);
      return min;
    }

    return value;
  }

  requireMoney(value: unknown, field: string): number {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
      this.fail(`${field} must be a number of zero or more.`);
      return 0;
    }

    return roundCurrency(value);
  }

  optionalString(value: unknown, field: string): string | null {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value !== "string") {
      this.fail(`${field} must be a string or null.`);
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}

const sanitizeActivity = (value: unknown, collector: Collector, path: string): PlannedActivity => {
  if (!isRecord(value)) {
    collector.fail(`${path} must be an object.`);
    value = {};
  }

  const raw = value as Record<string, unknown>;
  const time =
    typeof raw.time === "string" && TIME_PATTERN.test(raw.time.trim()) ? raw.time.trim() : "";

  if (!time) {
    collector.fail(`${path}.time must use 24-hour HH:MM format.`);
  }

  return {
    id: typeof raw.id === "string" && raw.id.trim().length > 0 ? raw.id.trim() : randomUUID(),
    poiId: collector.optionalString(raw.poiId, `${path}.poiId`),
    time: time || "09:00",
    title: collector.requireString(raw.title, `${path}.title`, { maxLength: 160 }),
    description: collector.requireString(raw.description, `${path}.description`, {
      maxLength: 800
    }),
    location: collector.requireString(raw.location, `${path}.location`, { maxLength: 160 }),
    category: collector.requireString(raw.category, `${path}.category`, { maxLength: 60 }),
    durationMinutes: collector.requireInteger(
      raw.durationMinutes,
      `${path}.durationMinutes`,
      5,
      720
    ),
    estimatedCost: collector.requireMoney(raw.estimatedCost, `${path}.estimatedCost`)
  };
};

const sanitizeDay = (value: unknown, collector: Collector, expectedDay: number): PlannedDay => {
  if (!isRecord(value)) {
    collector.fail(`days[${expectedDay - 1}] must be an object.`);
    value = {};
  }

  const raw = value as Record<string, unknown>;
  const path = `days[${expectedDay - 1}]`;

  if (raw.day !== undefined && raw.day !== expectedDay) {
    collector.fail(`${path}.day must be ${expectedDay} so the itinerary stays in order.`);
  }

  const date = collector.optionalString(raw.date, `${path}.date`);

  if (date && !DATE_PATTERN.test(date)) {
    collector.fail(`${path}.date must use YYYY-MM-DD format.`);
  }

  const rawActivities = Array.isArray(raw.activities) ? raw.activities : [];

  if (rawActivities.length === 0) {
    collector.fail(`${path}.activities must contain at least one activity.`);
  }

  if (rawActivities.length > MAX_ACTIVITIES_PER_DAY) {
    collector.fail(
      `${path}.activities must contain ${MAX_ACTIVITIES_PER_DAY} activities or fewer.`
    );
  }

  const activities = rawActivities
    .slice(0, MAX_ACTIVITIES_PER_DAY)
    .map((activity, index) =>
      sanitizeActivity(activity, collector, `${path}.activities[${index}]`)
    );

  for (let index = 1; index < activities.length; index += 1) {
    if (toMinutes(activities[index].time) <= toMinutes(activities[index - 1].time)) {
      collector.fail(`${path}.activities must be ordered by start time without overlaps.`);
      break;
    }
  }

  return {
    day: expectedDay,
    date,
    city: collector.requireString(raw.city, `${path}.city`, { maxLength: 120 }),
    summary: collector.optionalString(raw.summary, `${path}.summary`) ?? "",
    transferNote: collector.optionalString(raw.transferNote, `${path}.transferNote`),
    activities,
    // Always derived, never trusted from the payload.
    estimatedCost: roundCurrency(
      activities.reduce((total, activity) => total + activity.estimatedCost, 0)
    )
  };
};

const sanitizeCostBreakdown = (
  value: unknown,
  collector: Collector,
  activitiesTotal: number
): TripCostBreakdown => {
  const raw = isRecord(value) ? value : {};

  if (raw.currency !== undefined && raw.currency !== "USD") {
    collector.fail("costBreakdown.currency must be USD.");
  }

  const lodging = collector.requireMoney(raw.lodging ?? 0, "costBreakdown.lodging");
  const transport = collector.requireMoney(raw.transport ?? 0, "costBreakdown.transport");

  return {
    activities: activitiesTotal,
    lodging,
    transport,
    total: roundCurrency(activitiesTotal + lodging + transport),
    currency: "USD",
    perTraveler: true
  };
};

/**
 * Rebuilds an itinerary from validated primitives, dropping unknown fields and recomputing
 * every derived total. Used both on engine output and on client-supplied itineraries, so a
 * malformed plan can never reach storage.
 */
export const sanitizeItinerary = (value: unknown): GeneratedItinerary => {
  const collector = new Collector();

  if (!isRecord(value)) {
    throw new ItineraryValidationError(["The itinerary must be a JSON object."]);
  }

  const tripTitle = collector.requireString(value.tripTitle, "tripTitle", { maxLength: 160 });
  const rawDays = Array.isArray(value.days) ? value.days : [];

  if (rawDays.length === 0) {
    collector.fail("days must contain at least one day.");
  }

  if (rawDays.length > MAX_DURATION_DAYS) {
    collector.fail(`days must contain ${MAX_DURATION_DAYS} days or fewer.`);
  }

  const days = rawDays
    .slice(0, MAX_DURATION_DAYS)
    .map((day, index) => sanitizeDay(day, collector, index + 1));

  const duration = collector.requireInteger(value.duration, "duration", 1, MAX_DURATION_DAYS);

  if (days.length > 0 && duration !== days.length) {
    collector.fail(`duration must match the number of days planned (${days.length}).`);
  }

  const rawDestinations = Array.isArray(value.destinations) ? value.destinations : [];

  if (rawDestinations.length === 0) {
    collector.fail("destinations must list at least one place.");
  }

  const destinations = rawDestinations
    .slice(0, 12)
    .map((destination, index) =>
      collector.requireString(destination, `destinations[${index}]`, { maxLength: 120 })
    );

  const activitiesTotal = roundCurrency(days.reduce((total, day) => total + day.estimatedCost, 0));
  const costBreakdown = sanitizeCostBreakdown(value.costBreakdown, collector, activitiesTotal);

  const planningNotes = (Array.isArray(value.planningNotes) ? value.planningNotes : [])
    .slice(0, 25)
    .filter((note): note is string => typeof note === "string" && note.trim().length > 0)
    .map((note) => note.trim());

  if (collector.issues.length > 0) {
    throw new ItineraryValidationError(collector.issues);
  }

  return {
    tripTitle,
    duration: days.length,
    destinations,
    days,
    estimatedCost: costBreakdown.total,
    costBreakdown,
    planningNotes
  };
};
