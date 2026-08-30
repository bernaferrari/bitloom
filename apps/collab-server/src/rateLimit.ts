import type { IncomingMessage, ServerResponse } from "node:http";
import { CollaborationAuthError } from "./errors.js";

export const DEFAULT_RATE_LIMIT_MAX_KEYS = 10_000;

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

export const DEFAULT_RATE_LIMIT_PER_SECOND = 100;

export function parseRateLimitPerSecond(value: string | undefined): number {
  const limit = Number(value ?? DEFAULT_RATE_LIMIT_PER_SECOND);
  if (!Number.isSafeInteger(limit) || limit < 1) {
    throw new Error("COLLAB_RATE_LIMIT_PER_SECOND must be a positive integer");
  }
  return limit;
}

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
    private readonly maxKeys = DEFAULT_RATE_LIMIT_MAX_KEYS,
  ) {
    if (!Number.isSafeInteger(maxKeys) || maxKeys < 1) {
      throw new Error("rate limiter maxKeys must be a positive integer");
    }
  }

  consume(key: string): void {
    const timestamp = this.now();
    const windowStart = timestamp - this.windowMs;
    let hits = this.hits.get(key);
    if (!hits) {
      this.evictExpired(windowStart);
      if (this.hits.size >= this.maxKeys) this.evictOldest();
      hits = [];
    } else {
      hits = hits.filter((at) => at > windowStart);
    }
    if (hits.length >= this.limit) {
      this.hits.set(key, hits);
      throw new CollaborationAuthError("rate_limited");
    }
    hits.push(timestamp);
    this.hits.set(key, hits);
  }

  release(key: string): void {
    this.hits.delete(key);
  }

  get size(): number {
    return this.hits.size;
  }

  private evictExpired(windowStart: number): void {
    for (const [key, hits] of this.hits) {
      if (hits.every((at) => at <= windowStart)) this.hits.delete(key);
    }
  }

  private evictOldest(): void {
    let oldestKey: string | undefined;
    let oldestAt = Number.POSITIVE_INFINITY;
    for (const [key, hits] of this.hits) {
      const at = hits[hits.length - 1] ?? 0;
      if (at < oldestAt) {
        oldestAt = at;
        oldestKey = key;
      }
    }
    if (oldestKey !== undefined) this.hits.delete(oldestKey);
  }
}

export type RateLimitIdentityOptions = Readonly<{ trustProxy?: boolean }>;

/** Pre-auth identity. Never use bearer material here: invalid credentials are attacker-controlled. */
export function rateLimitIdentity(
  request: IncomingMessage,
  options: RateLimitIdentityOptions = {},
): string {
  let address = request.socket.remoteAddress ?? "unknown";
  if (options.trustProxy) {
    const forwarded = request.headers["x-forwarded-for"];
    const first = typeof forwarded === "string" ? forwarded.split(",", 1)[0]?.trim() : undefined;
    if (first) address = first;
  }
  return `ip:${address}`;
}

export type RateLimitedHandler = (
  request: IncomingMessage,
  response: ServerResponse,
) => Promise<boolean>;

export function createRateLimitMiddleware(
  handler: RateLimitedHandler,
  limiter: SlidingWindowRateLimiter,
  options: RateLimitIdentityOptions = {},
): RateLimitedHandler {
  return async (request, response) => {
    try {
      limiter.consume(rateLimitIdentity(request, options));
    } catch {
      response.writeHead(429, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      response.end(JSON.stringify({ error: "rate_limited" }));
      return true;
    }
    return handler(request, response);
  };
}
