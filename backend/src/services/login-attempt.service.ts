import { HttpError } from "../utils/http-error";

interface AttemptState {
  count: number;
  firstAttemptAt: number;
  blockedUntil: number | null;
}

export class LoginAttemptService {
  private readonly attempts = new Map<string, AttemptState>();

  constructor(
    private readonly maxAttempts: number,
    private readonly windowMs: number,
    private readonly blockDurationMs: number
  ) {}

  assertCanAttempt(key: string): void {
    this.pruneExpiredEntries();

    const state = this.attempts.get(key);
    if (state?.blockedUntil && state.blockedUntil > Date.now()) {
      throw new HttpError("Too many failed login attempts. Try again later.", 429);
    }
  }

  recordFailure(key: string): void {
    this.pruneExpiredEntries();

    const now = Date.now();
    const existing = this.attempts.get(key);

    if (!existing || now - existing.firstAttemptAt > this.windowMs) {
      this.attempts.set(key, {
        count: 1,
        firstAttemptAt: now,
        blockedUntil: null
      });
      return;
    }

    existing.count += 1;

    if (existing.count >= this.maxAttempts) {
      existing.blockedUntil = now + this.blockDurationMs;
    }
  }

  recordSuccess(key: string): void {
    this.attempts.delete(key);
  }

  private pruneExpiredEntries(): void {
    const now = Date.now();

    for (const [key, state] of this.attempts.entries()) {
      const windowExpired = now - state.firstAttemptAt > this.windowMs;
      const blockExpired = state.blockedUntil !== null && state.blockedUntil <= now;

      if (windowExpired || blockExpired) {
        this.attempts.delete(key);
      }
    }
  }
}

export const loginAttemptService = new LoginAttemptService(5, 15 * 60 * 1000, 15 * 60 * 1000);
