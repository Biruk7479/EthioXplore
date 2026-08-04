/**
 * Events, backed by the API.
 *
 * The screens keep working with the friendly `EventItem` shape (display date, `image`,
 * `organizer`); this provider is the only place that knows about the API's field names, ISO dates
 * and ticket counts.
 */

import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import {
  bookEventTickets,
  createEvent,
  listEvents,
  listMyEvents,
  listOrganizerTickets,
} from '../services/events';
import { ApiEvent, EventBooking } from '../services/types';
import { isHotelAdmin, useSession } from '../store/session';
import { formatEventDate } from '../utils/stay';

export type EventItem = {
  id: string;
  title: string;
  location: string;
  /** Display form, e.g. "Jan 19, 2026". */
  date: string;
  /** The API form, YYYY-MM-DD, for edits and sorting. */
  isoDate: string;
  time: string;
  price: number;
  image: string;
  category: string;
  description: string;
  organizer: string;
  capacity: number;
  booked: number;
  spotsLeft: number;
  isSoldOut: boolean;
};

export type Booking = {
  id: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  tickets: number;
  total: number;
  date: string;
  status: 'confirmed' | 'cancelled';
};

type NewEvent = {
  title: string;
  location: string;
  date: string;
  time: string;
  price: number;
  capacity: number;
  category: string;
  description: string;
  organizer: string;
  image?: string;
};

type EventsContextType = {
  events: EventItem[];
  /** Events the signed-in organizer owns, drafts included. Empty for travellers. */
  organizedEvents: EventItem[];
  bookings: Booking[];
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  addEvent: (event: NewEvent) => Promise<void>;
  bookEvent: (booking: { eventId: string; tickets: number; name: string; email: string }) => Promise<void>;
  getEventBookings: (eventId: string) => Booking[];
};

const EventsContext = createContext<EventsContextType | null>(null);

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?q=80&w=800&auto=format&fit=crop';

const toEventItem = (event: ApiEvent): EventItem => ({
  id: event.id,
  title: event.title,
  location: event.location,
  date: formatEventDate(event.date),
  isoDate: event.date,
  time: event.time,
  price: event.price,
  image: event.imageUrl ?? FALLBACK_IMAGE,
  category: event.category,
  description: event.description,
  organizer: event.organizerName,
  capacity: event.capacity,
  booked: event.booked,
  spotsLeft: event.spotsLeft,
  isSoldOut: event.isSoldOut,
});

const toBooking = (booking: EventBooking): Booking => ({
  id: booking.id,
  eventId: booking.eventId,
  eventTitle: booking.eventTitle,
  name: booking.guestName,
  email: booking.guestEmail,
  tickets: booking.tickets,
  total: booking.totalPrice,
  date: booking.createdAt.slice(0, 10),
  status: booking.status,
});

export const EventsProvider = ({ children }: { children: ReactNode }) => {
  const user = useSession((state) => state.user);
  const organizer = isHotelAdmin(user);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [organizedEvents, setOrganizedEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setError('');
    try {
      const published = await listEvents();
      setEvents(published.map(toEventItem));

      // Organizer-only reads; a traveller has nothing to see here.
      if (organizer) {
        const [mine, sales] = await Promise.all([listMyEvents(), listOrganizerTickets()]);
        setOrganizedEvents(mine.map(toEventItem));
        setBookings(sales.map(toBooking));
      } else {
        setOrganizedEvents([]);
        setBookings([]);
      }
    } catch {
      setError('Could not load events. Is the backend running?');
    }
  }, [organizer]);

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

  const addEvent = async (event: NewEvent) => {
    await createEvent({
      title: event.title,
      description: event.description,
      location: event.location,
      date: event.date,
      time: event.time,
      price: event.price,
      capacity: event.capacity,
      category: event.category,
      organizerName: event.organizer,
      imageUrl: event.image ?? null,
    });

    await refresh();
  };

  const bookEvent = async (booking: {
    eventId: string;
    tickets: number;
    name: string;
    email: string;
  }) => {
    await bookEventTickets(booking.eventId, booking.tickets, {
      guestName: booking.name,
      guestEmail: booking.email,
    });

    await refresh();
  };

  const getEventBookings = (eventId: string) => bookings.filter((b) => b.eventId === eventId);

  return (
    <EventsContext.Provider
      value={{
        events,
        organizedEvents,
        bookings,
        loading,
        error,
        refresh,
        addEvent,
        bookEvent,
        getEventBookings,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
};

export const useEvents = () => {
  const ctx = useContext(EventsContext);
  if (!ctx) throw new Error('useEvents must be used within EventsProvider');
  return ctx;
};
