import { api } from './api';
import { ApiEvent, EventBooking, EventInput, EventSearchParams } from './types';

function cleanParams(params: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
}

/* ── Traveller ─────────────────────────────────────────────────────────── */

export async function listEvents(params: EventSearchParams = {}): Promise<ApiEvent[]> {
  const { data } = await api.get<{ events: ApiEvent[] }>('/events', { params: cleanParams(params) });
  return data.events;
}

export async function getEvent(eventId: string): Promise<ApiEvent> {
  const { data } = await api.get<{ event: ApiEvent }>(`/events/${eventId}`);
  return data.event;
}

export async function bookEventTickets(
  eventId: string,
  tickets: number,
  guest: { guestName?: string; guestEmail?: string } = {},
): Promise<EventBooking> {
  const { data } = await api.post<{ booking: EventBooking }>(`/events/${eventId}/bookings`, {
    tickets,
    ...guest,
  });
  return data.booking;
}

export async function listMyTickets(): Promise<EventBooking[]> {
  const { data } = await api.get<{ bookings: EventBooking[] }>('/events/bookings/me');
  return data.bookings;
}

export async function cancelTickets(bookingId: string): Promise<EventBooking> {
  const { data } = await api.post<{ booking: EventBooking }>(`/events/bookings/${bookingId}/cancel`);
  return data.booking;
}

/* ── Organizer ─────────────────────────────────────────────────────────── */

export async function listMyEvents(): Promise<ApiEvent[]> {
  const { data } = await api.get<{ events: ApiEvent[] }>('/events/mine');
  return data.events;
}

export async function createEvent(input: EventInput): Promise<ApiEvent> {
  const { data } = await api.post<{ event: ApiEvent }>('/events', input);
  return data.event;
}

export async function updateEvent(eventId: string, input: Partial<EventInput>): Promise<ApiEvent> {
  const { data } = await api.patch<{ event: ApiEvent }>(`/events/${eventId}`, input);
  return data.event;
}

export async function deleteEvent(eventId: string): Promise<void> {
  await api.delete(`/events/${eventId}`);
}

/** Ticket sales across every event the signed-in organizer owns. */
export async function listOrganizerTickets(): Promise<EventBooking[]> {
  const { data } = await api.get<{ bookings: EventBooking[] }>('/events/bookings/organized');
  return data.bookings;
}
