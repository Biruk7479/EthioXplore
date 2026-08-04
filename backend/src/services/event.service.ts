import { randomInt, randomUUID } from "crypto";

import { env } from "../config/env";
import {
  CreateEventBookingInput,
  CreateEventInput,
  EventBookingStatus,
  EventBookingView,
  EventSearchQuery,
  EventView,
  StoredEvent,
  StoredEventBooking,
  UpdateEventInput
} from "../models/event.model";
import { UserRole } from "../models/user.model";
import { HttpError } from "../utils/http-error";
import { authService } from "./auth.service";
import { parseCalendarDate } from "./availability";
import { EventRepository } from "./event.repository";
import { Actor } from "./hotel.service";

const MAX_TICKETS_PER_BOOKING = 10;
const MAX_CAPACITY = 100000;
const MAX_PRICE = 1000000;

export class EventService {
  constructor(private readonly events: EventRepository) {}

  // ── Traveller side ────────────────────────────────────────────────────────

  async listEvents(query: EventSearchQuery = {}): Promise<EventView[]> {
    const [events, bookings] = await Promise.all([
      this.events.listEvents(),
      this.events.listBookings()
    ]);

    const search = query.search?.trim().toLowerCase();
    const category = query.category?.trim().toLowerCase();
    const city = query.city?.trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);
    const upcomingOnly = query.upcoming !== false;

    return events
      .filter((event) => event.isPublished)
      .filter((event) => (upcomingOnly ? event.date >= today : true))
      .filter((event) =>
        category && category !== "all" ? event.category.toLowerCase() === category : true
      )
      .filter((event) => (city ? event.city.toLowerCase() === city : true))
      .filter((event) =>
        search
          ? `${event.title} ${event.location} ${event.city}`.toLowerCase().includes(search)
          : true
      )
      .map((event) => this.toEventView(event, bookings))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getEvent(eventId: string): Promise<EventView> {
    const event = await this.events.findEventById(eventId);

    if (!event || !event.isPublished) {
      throw new HttpError("Event not found.", 404);
    }

    const bookings = await this.events.listBookings();
    return this.toEventView(event, bookings);
  }

  // ── Organizer side ────────────────────────────────────────────────────────

  async listOrganizedEvents(actor: Actor): Promise<EventView[]> {
    const events =
      actor.role === UserRole.SUPER_ADMIN
        ? await this.events.listEvents()
        : await this.events.findEventsByOrganizer(actor.id);

    const bookings = await this.events.listBookings();
    return events.map((event) => this.toEventView(event, bookings));
  }

  async createEvent(actor: Actor, input: CreateEventInput): Promise<EventView> {
    const organizer = await authService.getSafeUserById(actor.id);
    const now = new Date().toISOString();

    const event: StoredEvent = {
      id: randomUUID(),
      organizerId: actor.id,
      title: this.validateText(input.title, "Event title", 2, 80),
      description: this.validateOptionalText(input.description, "Description", 800),
      location: this.validateText(input.location, "Location", 2, 120),
      city: this.validateOptionalText(input.city, "City", 60) || this.cityFrom(input.location),
      date: parseCalendarDate(input.date, "Event date"),
      time: this.validateOptionalText(input.time, "Time", 20) || "10:00 AM",
      price: this.validatePrice(input.price),
      capacity: this.validateInteger(input.capacity, "Capacity", 1, MAX_CAPACITY),
      category: this.validateOptionalText(input.category, "Category", 30) || "Culture",
      organizerName:
        this.validateOptionalText(input.organizerName, "Organizer name", 80) || organizer.name,
      imageUrl: this.validateImageUrl(input.imageUrl),
      isPublished: input.isPublished ?? true,
      createdAt: now,
      updatedAt: now
    };

    await this.events.createEvent(event);

    return this.toEventView(event, []);
  }

  async updateEvent(actor: Actor, eventId: string, input: UpdateEventInput): Promise<EventView> {
    const event = await this.requireOwnedEvent(actor, eventId);
    const bookings = await this.events.listBookings();
    const booked = this.countTickets(bookings, event.id);

    const capacity =
      input.capacity === undefined
        ? event.capacity
        : this.validateInteger(input.capacity, "Capacity", 1, MAX_CAPACITY);

    if (capacity < booked) {
      throw new HttpError(
        `${booked} tickets are already sold, so capacity cannot drop below that.`,
        409
      );
    }

    const updated: StoredEvent = {
      ...event,
      title:
        input.title === undefined
          ? event.title
          : this.validateText(input.title, "Event title", 2, 80),
      description:
        input.description === undefined
          ? event.description
          : this.validateOptionalText(input.description, "Description", 800),
      location:
        input.location === undefined
          ? event.location
          : this.validateText(input.location, "Location", 2, 120),
      city:
        input.city === undefined ? event.city : this.validateOptionalText(input.city, "City", 60),
      date: input.date === undefined ? event.date : parseCalendarDate(input.date, "Event date"),
      time:
        input.time === undefined ? event.time : this.validateOptionalText(input.time, "Time", 20),
      price: input.price === undefined ? event.price : this.validatePrice(input.price),
      capacity,
      category:
        input.category === undefined
          ? event.category
          : this.validateOptionalText(input.category, "Category", 30) || event.category,
      organizerName:
        input.organizerName === undefined
          ? event.organizerName
          : this.validateOptionalText(input.organizerName, "Organizer name", 80) ||
            event.organizerName,
      imageUrl:
        input.imageUrl === undefined ? event.imageUrl : this.validateImageUrl(input.imageUrl),
      isPublished: input.isPublished === undefined ? event.isPublished : Boolean(input.isPublished),
      updatedAt: new Date().toISOString()
    };

    await this.events.updateEvent(updated);

    return this.toEventView(updated, bookings);
  }

  async deleteEvent(actor: Actor, eventId: string): Promise<void> {
    const event = await this.requireOwnedEvent(actor, eventId);
    const bookings = await this.events.findBookingsByEvent(event.id);
    const hasLiveTickets = bookings.some(
      (booking) => booking.status === EventBookingStatus.CONFIRMED
    );

    if (hasLiveTickets) {
      throw new HttpError("This event has tickets sold. Unpublish it instead of deleting it.", 409);
    }

    await this.events.deleteEvent(event.id);
  }

  // ── Tickets ───────────────────────────────────────────────────────────────

  async bookTickets(
    userId: string,
    eventId: string,
    input: CreateEventBookingInput
  ): Promise<EventBookingView> {
    const event = await this.events.findEventById(eventId);

    if (!event || !event.isPublished) {
      throw new HttpError("Event not found.", 404);
    }

    if (event.date < new Date().toISOString().slice(0, 10)) {
      throw new HttpError("That event has already taken place.", 409);
    }

    const tickets = this.validateInteger(input.tickets, "Tickets", 1, MAX_TICKETS_PER_BOOKING);
    const buyer = await authService.getSafeUserById(userId);
    const guestName = this.validateOptionalText(input.guestName, "Name", 80) || buyer.name;
    const guestEmail = this.validateOptionalText(input.guestEmail, "Email", 120) || buyer.email;
    const now = new Date().toISOString();

    const booking = await this.events.createBookingChecked((existing) => {
      const spotsLeft = event.capacity - this.countTickets(existing, event.id);

      if (spotsLeft < tickets) {
        throw new HttpError(
          spotsLeft <= 0
            ? "This event is sold out."
            : `Only ${spotsLeft} ticket(s) are left for this event.`,
          409
        );
      }

      return {
        id: randomUUID(),
        reference: this.nextReference(existing),
        eventId: event.id,
        organizerId: event.organizerId,
        userId,
        eventTitle: event.title,
        eventDate: event.date,
        eventTime: event.time,
        eventLocation: event.location,
        eventImageUrl: event.imageUrl,
        guestName,
        guestEmail,
        tickets,
        pricePerTicket: event.price,
        totalPrice: Math.round(event.price * tickets * 100) / 100,
        currency: "ETB",
        status: EventBookingStatus.CONFIRMED,
        createdAt: now,
        updatedAt: now,
        cancelledAt: null
      } satisfies StoredEventBooking;
    });

    return this.toBookingView(booking);
  }

  async listMyTickets(userId: string): Promise<EventBookingView[]> {
    const bookings = await this.events.findBookingsByUser(userId);
    return bookings.map((booking) => this.toBookingView(booking));
  }

  async listEventBookings(actor: Actor, eventId: string): Promise<EventBookingView[]> {
    await this.requireOwnedEvent(actor, eventId);
    const bookings = await this.events.findBookingsByEvent(eventId);
    return bookings.map((booking) => this.toBookingView(booking));
  }

  async listOrganizerBookings(actor: Actor): Promise<EventBookingView[]> {
    const bookings =
      actor.role === UserRole.SUPER_ADMIN
        ? [...(await this.events.listBookings())].sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
          )
        : await this.events.findBookingsByOrganizer(actor.id);

    return bookings.map((booking) => this.toBookingView(booking));
  }

  async cancelBooking(actor: Actor, bookingId: string): Promise<EventBookingView> {
    const booking = await this.events.findBookingById(bookingId);
    const mayView =
      booking &&
      (booking.userId === actor.id ||
        booking.organizerId === actor.id ||
        actor.role === UserRole.SUPER_ADMIN);

    if (!booking || !mayView) {
      throw new HttpError("Booking not found.", 404);
    }

    if (booking.status === EventBookingStatus.CANCELLED) {
      throw new HttpError("Those tickets have already been cancelled.", 409);
    }

    const now = new Date().toISOString();
    const cancelled = await this.events.updateBooking({
      ...booking,
      status: EventBookingStatus.CANCELLED,
      cancelledAt: now,
      updatedAt: now
    });

    return this.toBookingView(cancelled);
  }

  async requireOwnedEvent(actor: Actor, eventId: string): Promise<StoredEvent> {
    const event = await this.events.findEventById(eventId);

    if (!event) {
      throw new HttpError("Event not found.", 404);
    }

    if (event.organizerId !== actor.id && actor.role !== UserRole.SUPER_ADMIN) {
      throw new HttpError("You do not have permission to manage this event.", 403);
    }

    return event;
  }

  // ── Internals ─────────────────────────────────────────────────────────────

  private countTickets(bookings: StoredEventBooking[], eventId: string): number {
    return bookings
      .filter(
        (booking) => booking.eventId === eventId && booking.status === EventBookingStatus.CONFIRMED
      )
      .reduce((total, booking) => total + booking.tickets, 0);
  }

  private toEventView(event: StoredEvent, bookings: StoredEventBooking[]): EventView {
    const booked = this.countTickets(bookings, event.id);
    const spotsLeft = Math.max(0, event.capacity - booked);

    return {
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      city: event.city,
      date: event.date,
      time: event.time,
      price: event.price,
      capacity: event.capacity,
      category: event.category,
      organizerName: event.organizerName,
      imageUrl: event.imageUrl,
      currency: "ETB",
      isPublished: event.isPublished,
      booked,
      spotsLeft,
      isSoldOut: spotsLeft === 0
    };
  }

  private toBookingView(booking: StoredEventBooking): EventBookingView {
    const { organizerId: _organizerId, ...view } = booking;
    return view;
  }

  private nextReference(existing: StoredEventBooking[]): string {
    const taken = new Set(existing.map((booking) => booking.reference));

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const reference = `EV-${randomInt(100000, 1000000)}`;

      if (!taken.has(reference)) {
        return reference;
      }
    }

    return `EV-${Date.now().toString().slice(-6)}`;
  }

  /** Falls back to the last comma-separated part of a location, e.g. "Lalibela, Amhara" → "Amhara". */
  private cityFrom(location: unknown): string {
    if (typeof location !== "string") {
      return "";
    }

    const parts = location.split(",").map((part) => part.trim());
    return parts[parts.length - 1] ?? "";
  }

  private validateText(value: unknown, label: string, min: number, max: number): string {
    const text = typeof value === "string" ? value.trim() : "";

    if (text.length < min || text.length > max) {
      throw new HttpError(`${label} must be between ${min} and ${max} characters long.`, 400);
    }

    return text;
  }

  private validateOptionalText(value: unknown, label: string, max: number): string {
    if (value === undefined || value === null) {
      return "";
    }

    if (typeof value !== "string") {
      throw new HttpError(`${label} must be text.`, 400);
    }

    const text = value.trim();

    if (text.length > max) {
      throw new HttpError(`${label} must be at most ${max} characters long.`, 400);
    }

    return text;
  }

  private validatePrice(value: unknown): number {
    const price = Number(value);

    if (!Number.isFinite(price) || price < 0 || price > MAX_PRICE) {
      throw new HttpError(`Price must be a number between 0 and ${MAX_PRICE}.`, 400);
    }

    return Math.round(price * 100) / 100;
  }

  private validateInteger(value: unknown, label: string, min: number, max: number): number {
    const parsed = Number(value);

    if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
      throw new HttpError(`${label} must be a whole number between ${min} and ${max}.`, 400);
    }

    return parsed;
  }

  private validateImageUrl(value: unknown): string | null {
    if (value === undefined || value === null || value === "") {
      return null;
    }

    if (typeof value !== "string") {
      throw new HttpError("Image URL must be text.", 400);
    }

    const url = value.trim();

    if (!/^https?:\/\/\S+$/i.test(url) || url.length > 500) {
      throw new HttpError("Image URL must be a valid http(s) link.", 400);
    }

    return url;
  }
}

export const eventRepository = new EventRepository(env.eventDataFile);
export const eventService = new EventService(eventRepository);
