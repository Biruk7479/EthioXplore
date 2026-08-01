import { BookingStatus, StoredBooking } from "../models/hotel.model";
import { HttpError } from "../utils/http-error";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_NIGHTS = 30;

export interface DateRange {
  checkIn: string;
  checkOut: string;
  nights: number;
}

/** Parses a YYYY-MM-DD calendar date as UTC midnight, rejecting values like 2026-02-31. */
export const parseCalendarDate = (value: unknown, label: string): string => {
  if (typeof value !== "string" || !DATE_PATTERN.test(value.trim())) {
    throw new HttpError(`${label} must be a date in YYYY-MM-DD format.`, 400);
  }

  const date = value.trim();
  const parsed = new Date(`${date}T00:00:00.000Z`);

  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new HttpError(`${label} is not a valid calendar date.`, 400);
  }

  return date;
};

const toTimestamp = (date: string): number => new Date(`${date}T00:00:00.000Z`).getTime();

export const nightsBetween = (checkIn: string, checkOut: string): number =>
  Math.round((toTimestamp(checkOut) - toTimestamp(checkIn)) / MS_PER_DAY);

/** Validates a stay and returns it with the number of nights worked out. */
export const parseStay = (checkInValue: unknown, checkOutValue: unknown): DateRange => {
  const checkIn = parseCalendarDate(checkInValue, "Check-in date");
  const checkOut = parseCalendarDate(checkOutValue, "Check-out date");
  const nights = nightsBetween(checkIn, checkOut);

  if (nights < 1) {
    throw new HttpError("Check-out must be at least one night after check-in.", 400);
  }

  if (nights > MAX_NIGHTS) {
    throw new HttpError(`A single booking can cover at most ${MAX_NIGHTS} nights.`, 400);
  }

  return { checkIn, checkOut, nights };
};

/**
 * Two stays clash when one starts before the other ends. Checkout day is not a clash: a room
 * freed on the 16th can be taken by a guest arriving on the 16th.
 */
export const staysOverlap = (
  first: { checkIn: string; checkOut: string },
  second: { checkIn: string; checkOut: string }
): boolean => first.checkIn < second.checkOut && second.checkIn < first.checkOut;

/** How many rooms of one type are already held by live bookings across a date range. */
export const countBookedRooms = (
  bookings: StoredBooking[],
  roomId: string,
  range: { checkIn: string; checkOut: string }
): number =>
  bookings
    .filter(
      (booking) =>
        booking.roomId === roomId &&
        booking.status !== BookingStatus.CANCELLED &&
        staysOverlap(booking, range)
    )
    .reduce((total, booking) => total + booking.rooms, 0);
