import { chmod, mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import { StoredHotel, StoredRoom } from "../models/hotel.model";

interface HotelStore {
  hotels: StoredHotel[];
  rooms: StoredRoom[];
}

/**
 * File-backed store for hotels and their rooms. Rooms live alongside hotels in one file so a
 * hotel and its rooms are always written under the same lock.
 */
export class HotelRepository {
  private initialized = false;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async listHotels(): Promise<StoredHotel[]> {
    const store = await this.readStore();
    return store.hotels;
  }

  async findHotelById(id: string): Promise<StoredHotel | null> {
    const store = await this.readStore();
    return store.hotels.find((hotel) => hotel.id === id) ?? null;
  }

  async findHotelsByOwner(ownerId: string): Promise<StoredHotel[]> {
    const store = await this.readStore();
    return store.hotels
      .filter((hotel) => hotel.ownerId === ownerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async listRooms(): Promise<StoredRoom[]> {
    const store = await this.readStore();
    return store.rooms;
  }

  async findRoomsByHotel(hotelId: string): Promise<StoredRoom[]> {
    const store = await this.readStore();
    return store.rooms
      .filter((room) => room.hotelId === hotelId)
      .sort((a, b) => a.pricePerNight - b.pricePerNight);
  }

  async findRoomById(roomId: string): Promise<StoredRoom | null> {
    const store = await this.readStore();
    return store.rooms.find((room) => room.id === roomId) ?? null;
  }

  async createHotel(hotel: StoredHotel): Promise<StoredHotel> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      store.hotels.push(hotel);
      await this.persistStore(store);
      return hotel;
    });
  }

  async updateHotel(hotel: StoredHotel): Promise<StoredHotel> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.hotels.findIndex((stored) => stored.id === hotel.id);

      if (index === -1) {
        throw new Error(`Hotel ${hotel.id} was not found.`);
      }

      store.hotels[index] = hotel;
      await this.persistStore(store);
      return hotel;
    });
  }

  /** Removes a hotel together with its rooms so no room is left orphaned. */
  async deleteHotel(hotelId: string): Promise<boolean> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.hotels.findIndex((stored) => stored.id === hotelId);

      if (index === -1) {
        return false;
      }

      store.hotels.splice(index, 1);
      store.rooms = store.rooms.filter((room) => room.hotelId !== hotelId);
      await this.persistStore(store);
      return true;
    });
  }

  async createRoom(room: StoredRoom): Promise<StoredRoom> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      store.rooms.push(room);
      await this.persistStore(store);
      return room;
    });
  }

  async updateRoom(room: StoredRoom): Promise<StoredRoom> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.rooms.findIndex((stored) => stored.id === room.id);

      if (index === -1) {
        throw new Error(`Room ${room.id} was not found.`);
      }

      store.rooms[index] = room;
      await this.persistStore(store);
      return room;
    });
  }

  async deleteRoom(roomId: string): Promise<boolean> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.rooms.findIndex((stored) => stored.id === roomId);

      if (index === -1) {
        return false;
      }

      store.rooms.splice(index, 1);
      await this.persistStore(store);
      return true;
    });
  }

  /** Writes a hotel and its rooms in one go. Used by the demo seeder. */
  async createHotelWithRooms(hotel: StoredHotel, rooms: StoredRoom[]): Promise<StoredHotel> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      store.hotels.push(hotel);
      store.rooms.push(...rooms);
      await this.persistStore(store);
      return hotel;
    });
  }

  async isEmpty(): Promise<boolean> {
    const store = await this.readStore();
    return store.hotels.length === 0;
  }

  private async readStore(): Promise<HotelStore> {
    await this.ensureInitialized();

    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<HotelStore>;

      return {
        hotels: Array.isArray(parsed.hotels) ? parsed.hotels : [],
        rooms: Array.isArray(parsed.rooms) ? parsed.rooms : []
      };
    } catch (error) {
      const maybeCode = (error as NodeJS.ErrnoException).code;

      if (maybeCode === "ENOENT") {
        await this.persistStore({ hotels: [], rooms: [] });
        return { hotels: [], rooms: [] };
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
        await this.persistStore({ hotels: [], rooms: [] });
      } else {
        throw error;
      }
    }

    this.initialized = true;
  }

  private async persistStore(store: HotelStore): Promise<void> {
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
