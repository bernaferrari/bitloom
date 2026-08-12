import { CollaborationAuthError } from "./errors.js";

export class FixedWindowRateLimiter {
  private readonly windows = new Map<string, { startsAt: number; count: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  consume(key: string): void {
    const timestamp = this.now();
    const current = this.windows.get(key);
    if (!current || timestamp - current.startsAt >= this.windowMs) {
      this.windows.set(key, { startsAt: timestamp, count: 1 });
      return;
    }
    current.count += 1;
    if (current.count > this.limit) throw new CollaborationAuthError("rate_limited");
  }

  release(key: string): void {
    this.windows.delete(key);
  }
}
