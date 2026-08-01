import { chmod, mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import { StoredBooking } from "../models/hotel.model";

interface BookingStore {
  bookings: StoredBooking[];
}

export class BookingRepository {
  private initialized = false;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async listAll(): Promise<StoredBooking[]> {
    const store = await this.readStore();
    return store.bookings;
  }

  async findById(id: string): Promise<StoredBooking | null> {
    const store = await this.readStore();
    return store.bookings.find((booking) => booking.id === id) ?? null;
  }

  async findByReference(reference: string): Promise<StoredBooking | null> {
    const store = await this.readStore();
    return store.bookings.find((booking) => booking.reference === reference) ?? null;
  }

  async findByUserId(userId: string): Promise<StoredBooking[]> {
    const store = await this.readStore();
    return store.bookings
      .filter((booking) => booking.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findByHotelId(hotelId: string): Promise<StoredBooking[]> {
    const store = await this.readStore();
    return store.bookings
      .filter((booking) => booking.hotelId === hotelId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findByOwnerId(ownerId: string): Promise<StoredBooking[]> {
    const store = await this.readStore();
    return store.bookings
      .filter((booking) => booking.hotelOwnerId === ownerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findByRoomId(roomId: string): Promise<StoredBooking[]> {
    const store = await this.readStore();
    return store.bookings.filter((booking) => booking.roomId === roomId);
  }

  async create(booking: StoredBooking): Promise<StoredBooking> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      store.bookings.push(booking);
      await this.persistStore(store);
      return booking;
    });
  }

  async update(booking: StoredBooking): Promise<StoredBooking> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.bookings.findIndex((stored) => stored.id === booking.id);

      if (index === -1) {
        throw new Error(`Booking ${booking.id} was not found.`);
      }

      store.bookings[index] = booking;
      await this.persistStore(store);
      return booking;
    });
  }

  /**
   * Runs the caller inside the write lock, giving it the bookings that already exist. Booking
   * creation reads availability and writes the new booking as one operation, so a second request
   * for the last free room cannot slip in between the check and the write.
   */
  async createChecked(build: (bookings: StoredBooking[]) => StoredBooking): Promise<StoredBooking> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const booking = build(store.bookings);
      store.bookings.push(booking);
      await this.persistStore(store);
      return booking;
    });
  }

  private async readStore(): Promise<BookingStore> {
    await this.ensureInitialized();

    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<BookingStore>;

      return {
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : []
      };
    } catch (error) {
      const maybeCode = (error as NodeJS.ErrnoException).code;

      if (maybeCode === "ENOENT") {
        await this.persistStore({ bookings: [] });
        return { bookings: [] };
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
        await this.persistStore({ bookings: [] });
      } else {
        throw error;
      }
    }

    this.initialized = true;
  }

  private async persistStore(store: BookingStore): Promise<void> {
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
