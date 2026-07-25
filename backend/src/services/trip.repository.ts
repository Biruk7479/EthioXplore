import { chmod, mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import { StoredTrip } from "../models/trip.model";

interface TripStore {
  trips: StoredTrip[];
}

export class TripRepository {
  private initialized = false;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async findById(id: string): Promise<StoredTrip | null> {
    const store = await this.readStore();
    return store.trips.find((trip) => trip.id === id) ?? null;
  }

  async findByUserId(userId: string): Promise<StoredTrip[]> {
    const store = await this.readStore();
    return store.trips
      .filter((trip) => trip.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async create(trip: StoredTrip): Promise<StoredTrip> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      store.trips.push(trip);
      await this.persistStore(store);
      return trip;
    });
  }

  async update(trip: StoredTrip): Promise<StoredTrip> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.trips.findIndex((storedTrip) => storedTrip.id === trip.id);

      if (index === -1) {
        throw new Error(`Trip ${trip.id} was not found.`);
      }

      store.trips[index] = trip;
      await this.persistStore(store);
      return trip;
    });
  }

  async delete(id: string): Promise<boolean> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.trips.findIndex((storedTrip) => storedTrip.id === id);

      if (index === -1) {
        return false;
      }

      store.trips.splice(index, 1);
      await this.persistStore(store);
      return true;
    });
  }

  private async readStore(): Promise<TripStore> {
    await this.ensureInitialized();

    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<TripStore>;

      return {
        trips: Array.isArray(parsed.trips) ? parsed.trips : []
      };
    } catch (error) {
      const maybeCode = (error as NodeJS.ErrnoException).code;

      if (maybeCode === "ENOENT") {
        await this.persistStore({ trips: [] });
        return { trips: [] };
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
        await this.persistStore({ trips: [] });
      } else {
        throw error;
      }
    }

    this.initialized = true;
  }

  private async persistStore(store: TripStore): Promise<void> {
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
