import { chmod, mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import { StoredUser } from "../models/user.model";

interface UserStore {
  users: StoredUser[];
}

export class UserRepository {
  private initialized = false;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async findByEmail(email: string): Promise<StoredUser | null> {
    const store = await this.readStore();
    return store.users.find((user) => user.email === email) ?? null;
  }

  async findById(id: string): Promise<StoredUser | null> {
    const store = await this.readStore();
    return store.users.find((user) => user.id === id) ?? null;
  }

  async create(user: StoredUser): Promise<StoredUser> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      store.users.push(user);
      await this.persistStore(store);
      return user;
    });
  }

  async update(user: StoredUser): Promise<StoredUser> {
    return this.withWriteLock(async () => {
      const store = await this.readStore();
      const index = store.users.findIndex((storedUser) => storedUser.id === user.id);

      if (index === -1) {
        throw new Error(`User ${user.id} was not found.`);
      }

      store.users[index] = user;
      await this.persistStore(store);
      return user;
    });
  }

  private async readStore(): Promise<UserStore> {
    await this.ensureInitialized();

    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<UserStore>;

      return {
        users: Array.isArray(parsed.users) ? parsed.users : []
      };
    } catch (error) {
      const maybeCode = (error as NodeJS.ErrnoException).code;

      if (maybeCode === "ENOENT") {
        await this.persistStore({ users: [] });
        return { users: [] };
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
        await this.persistStore({ users: [] });
      } else {
        throw error;
      }
    }

    this.initialized = true;
  }

  private async persistStore(store: UserStore): Promise<void> {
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
