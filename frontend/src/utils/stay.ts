import { StaySearch } from '../services/types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Today as YYYY-MM-DD, the format every date the API accepts uses. */
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return new Date(new Date(`${date}T00:00:00.000Z`).getTime() + days * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const from = new Date(`${checkIn}T00:00:00.000Z`).getTime();
  const to = new Date(`${checkOut}T00:00:00.000Z`).getTime();
  return Math.max(0, Math.round((to - from) / MS_PER_DAY));
}

/** "May 15" — the short form used in the hotel headers. */
export function formatShortDate(date: string): string {
  const [, month, day] = date.split('-');
  return `${MONTHS[Number(month) - 1]} ${Number(day)}`;
}

/** "May 15 - May 16, 2026" — the long form used on confirmations. */
export function formatDateRange(checkIn: string, checkOut: string): string {
  const [, inMonth, inDay] = checkIn.split('-');
  const [outYear, outMonth, outDay] = checkOut.split('-');
  return `${MONTHS_LONG[Number(inMonth) - 1]} ${Number(inDay)} - ${
    MONTHS_LONG[Number(outMonth) - 1]
  } ${Number(outDay)}, ${outYear}`;
}

/** "Jan 19, 2026" — how a single event date is shown. */
export function formatEventDate(date: string): string {
  const [year, month, day] = date.split('-');
  return `${MONTHS[Number(month) - 1]} ${Number(day)}, ${year}`;
}

export function formatCurrency(amount: number, currency = 'ETB'): string {
  return `${currency} ${Math.round(amount).toLocaleString('en-US')}`;
}

/** Tomorrow night for two, anywhere in Ethiopia: the stay the hotel screens open with. */
export function defaultStay(): StaySearch {
  const checkIn = addDays(today(), 1);
  return { city: '', checkIn, checkOut: addDays(checkIn, 1), guests: 2 };
}

export function pluralize(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** "Addis Ababa • May 15 – May 16 • 1 Night • 2 Guests" */
export function formatStayLabel(stay: StaySearch): string {
  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  return [
    stay.city || 'All Ethiopia',
    `${formatShortDate(stay.checkIn)} – ${formatShortDate(stay.checkOut)}`,
    pluralize(nights, 'Night'),
    pluralize(stay.guests, 'Guest'),
  ].join(' • ');
}
