import { chmod, mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import { StoredEvent, StoredEventBooking } from "../models/event.model";

interface EventStore {
  events: StoredEvent[];
  bookings: StoredEventBooking[];
}

/**
 * File-backed store for events and their ticket bookings. Both live in one file so a ticket sale
 * can check remaining capacity and write the booking under the same lock.
 */
export class EventRepository {
  private initialized = false;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async listEvents(): Promise<StoredEvent[]> {
    const store = await this.readStore();
    return store.events;
  }

  async findEventById(id: string): Promise<StoredEvent | null> {
    const store = await this.readStore();
    return store.events.find((event) => event.id === id) ?? null;
  }

  async findEventsByOrganizer(organizerId: string): Promise<StoredEvent[]> {
    const store = await this.readStore();
    return store.events
      .filter((event) => event.organizerId === organizerId)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async listBookings(): Promise<StoredEventBooking[]> {
    const store = await this.readStore();
    return store.bookings;
  }

  async findBookingById(id: string): Promise<StoredEventBooking | null> {
    const store = await this.readStore();
    return store.bookings.find((booking) => booking.id === id) ?? null;
  }

  async findBookingsByUser(userId: string): Promise<StoredEventBooking[]> {
    const store = await this.readStore();
    return store.bookings
      .filter((booking) => booking.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findBookingsByEvent(eventId: string): Promise<StoredEventBooking[]> {
    const store = await this.readStore();
    return store.bookings
      .filter((booking) => booking.eventId === eventId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findBookingsByOrganizer(organizerId: string): Promise<StoredEventBooking[]> {
    const store = await this.readStore();
    return store.bookings
      .filter((booking) => booking.organizerId === organizerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createEvent(event: StoredEvent): Promise<StoredEvent> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      store.events.push(event);
      await this.persistStore(store);
      return event;
    });
  }

  async createEvents(events: StoredEvent[]): Promise<void> {
    await this.withWriteLock(async () => {
      const store = await this.readStore();
      store.events.push(...events);
      await this.persistStore(store);
    });
  }

  async updateEvent(event: StoredEvent): Promise<StoredEvent> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.events.findIndex((stored) => stored.id === event.id);

      if (index === -1) {
        throw new Error(`Event ${event.id} was not found.`);
      }

      store.events[index] = event;
      await this.persistStore(store);
      return event;
    });
  }

  async deleteEvent(eventId: string): Promise<boolean> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.events.findIndex((stored) => stored.id === eventId);

      if (index === -1) {
        return false;
      }

      store.events.splice(index, 1);
      await this.persistStore(store);
      return true;
    });
  }

  /**
   * Sells tickets inside the write lock: the builder sees every booking that already exists, so
   * two buyers cannot both take the last seats.
   */
  async createBookingChecked(
    build: (bookings: StoredEventBooking[]) => StoredEventBooking
  ): Promise<StoredEventBooking> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const booking = build(store.bookings);
      store.bookings.push(booking);
      await this.persistStore(store);
      return booking;
    });
  }

  async updateBooking(booking: StoredEventBooking): Promise<StoredEventBooking> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.bookings.findIndex((stored) => stored.id === booking.id);

      if (index === -1) {
        throw new Error(`Event booking ${booking.id} was not found.`);
      }

      store.bookings[index] = booking;
      await this.persistStore(store);
      return booking;
    });
  }

  async isEmpty(): Promise<boolean> {
    const store = await this.readStore();
    return store.events.length === 0;
  }

  private async readStore(): Promise<EventStore> {
    await this.ensureInitialized();

    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<EventStore>;

      return {
        events: Array.isArray(parsed.events) ? parsed.events : [],
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : []
      };
    } catch (error) {
      const maybeCode = (error as NodeJS.ErrnoException).code;

      if (maybeCode === "ENOENT") {
        await this.persistStore({ events: [], bookings: [] });
        return { events: [], bookings: [] };
      }

      throw error;
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initialized) {
      return;
    }

    await mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      await readFile(this.filePath, "utf8");
    } catch (error) {
      const maybeCode = (error as NodeJS.ErrnoException).code;

      if (maybeCode === "ENOENT") {
        await this.persistStore({ events: [], bookings: [] });
      } else {
        throw error;
      }
    }

    this.initialized = true;
  }

  private async persistStore(store: EventStore): Promise<void> {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(store, null, 2), {
      encoding: "utf8",
      mode: 0o600
    });
    await chmod(this.filePath, 0o600);
  }

  private async withWriteLock<T>(callback: () => Promise<T>): Promise<T> {
    const previousLock = this.writeLock;
    let releaseLock!: () => void;

    this.writeLock = new Promise<void>((resolve) => {
      releaseLock = resolve;
    });

    await previousLock;

    try {
      return await callback();
    } finally {
      releaseLock();
    }
  }
}
