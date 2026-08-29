import type { IncomingMessage, ServerResponse } from "node:http";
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
  ) {}

  consume(key: string): void {
    const timestamp = this.now();
    const windowStart = timestamp - this.windowMs;
    const hits = (this.hits.get(key) ?? []).filter((at) => at > windowStart);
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
}

export function rateLimitIdentity(request: IncomingMessage): string {
  const authorization = request.headers.authorization;
  const match = typeof authorization === "string" ? /^Bearer (.+)$/.exec(authorization) : null;
  if (match) return `identity:${match[1]}`;
  return `ip:${request.socket.remoteAddress ?? "unknown"}`;
}

export type RateLimitedHandler = (
  request: IncomingMessage,
  response: ServerResponse,
) => Promise<boolean> | boolean;

export function createRateLimitMiddleware(
  handler: RateLimitedHandler,
  limiter: SlidingWindowRateLimiter,
): RateLimitedHandler {
  return async (request, response) => {
    try {
      limiter.consume(rateLimitIdentity(request));
    } catch {
      response.writeHead(429, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      response.end(JSON.stringify({ error: "rate_limited" }));
      return true;
    }
    return handler(request, response);
  };
}
