import type { IncomingMessage, ServerResponse } from "node:http";
import { describe, expect, it } from "vitest";
import {
  createRateLimitMiddleware,
  DEFAULT_RATE_LIMIT_PER_SECOND,
  FixedWindowRateLimiter,
  parseRateLimitPerSecond,
  rateLimitIdentity,
  SlidingWindowRateLimiter,
} from "./rateLimit";
import { CollaborationAuthError } from "./errors";

describe("FixedWindowRateLimiter", () => {
  it("bounds messages per socket and resets at the next window", () => {
    let now = 0;
    const limiter = new FixedWindowRateLimiter(2, 100, () => now);
    limiter.consume("socket-a");
    limiter.consume("socket-a");
    expect(() => limiter.consume("socket-a")).toThrow("rate_limited");
    now = 100;
    expect(() => limiter.consume("socket-a")).not.toThrow();
  });
});

describe("SlidingWindowRateLimiter", () => {
  it("allows exactly the limit within the window and rejects the rest", () => {
    let now = 0;
    const limiter = new SlidingWindowRateLimiter(3, 1_000, () => now);
    limiter.consume("client");
    limiter.consume("client");
    limiter.consume("client");
    expect(() => limiter.consume("client")).toThrow(CollaborationAuthError);
  });

  it("frees capacity as hits slide out of the window", () => {
    let now = 0;
    const limiter = new SlidingWindowRateLimiter(2, 1_000, () => now);
    limiter.consume("client");
    limiter.consume("client");
    expect(() => limiter.consume("client")).toThrow("rate_limited");
    now = 999;
    expect(() => limiter.consume("client")).toThrow("rate_limited");
    now = 1_001;
    limiter.consume("client");
    limiter.consume("client");
    expect(() => limiter.consume("client")).toThrow("rate_limited");
  });

  it("tracks identities independently", () => {
    const limiter = new SlidingWindowRateLimiter(1, 1_000, () => 0);
    limiter.consume("a");
    expect(() => limiter.consume("a")).toThrow("rate_limited");
    expect(() => limiter.consume("b")).not.toThrow();
  });

  it("bounds high-cardinality identities and never stores bearer material", () => {
    const limiter = new SlidingWindowRateLimiter(1, 1_000, () => 0, 2);
    limiter.consume("ip:10.0.0.1");
    limiter.consume("ip:10.0.0.2");
    limiter.consume("ip:10.0.0.3");
    expect(limiter.size).toBe(2);
  });
});

describe("rateLimitIdentity", () => {
  it("uses the client address and never retains bearer credentials", () => {
    const request = {
      headers: { authorization: "Bearer token-1" },
      socket: { remoteAddress: "10.0.0.1" },
    } as unknown as IncomingMessage;
    expect(rateLimitIdentity(request)).toBe("ip:10.0.0.1");
  });

  it("uses forwarded address only when proxy trust is explicit", () => {
    const request = {
      headers: { "x-forwarded-for": "198.51.100.9, 10.0.0.1" },
      socket: { remoteAddress: "10.0.0.1" },
    } as unknown as IncomingMessage;
    expect(rateLimitIdentity(request)).toBe("ip:10.0.0.1");
    expect(rateLimitIdentity(request, { trustProxy: true })).toBe("ip:198.51.100.9");
  });

  it("falls back to the client address without credentials", () => {
    const request = {
      headers: {},
      socket: { remoteAddress: "10.0.0.2" },
    } as unknown as IncomingMessage;
    expect(rateLimitIdentity(request)).toBe("ip:10.0.0.2");
  });
});

describe("createRateLimitMiddleware", () => {
  function stubResponse(): ServerResponse & { status: number; body: string } {
    const response = {
      writeHead(status: number) {
        response.status = status;
        return response;
      },
      end(body?: string) {
        response.body = body ?? "";
      },
      status: 0,
      body: "",
    };
    return response as ServerResponse & { status: number; body: string };
  }

  function stubRequest(authorization?: string): IncomingMessage {
    return {
      headers: authorization ? { authorization } : {},
      socket: { remoteAddress: "10.0.0.9" },
    } as unknown as IncomingMessage;
  }

  it("returns 429 for requests beyond the per-identity limit", async () => {
    let now = 0;
    const limiter = new SlidingWindowRateLimiter(100, 1_000, () => now);
    let forwarded = 0;
    const middleware = createRateLimitMiddleware(async () => {
      forwarded += 1;
      return true;
    }, limiter);
    const statuses: number[] = [];
    for (let i = 0; i < 200; i += 1) {
      const response = stubResponse();
      await middleware(stubRequest("Bearer same-identity"), response);
      statuses.push(response.status);
    }
    expect(statuses.slice(0, 100)).toEqual(Array<number>(100).fill(0));
    expect(statuses.slice(100)).toEqual(Array<number>(100).fill(429));
    expect(forwarded).toBe(100);
    now = 1_001;
    const response = stubResponse();
    await middleware(stubRequest("Bearer same-identity"), response);
    expect(response.status).toBe(0);
  });

  it("throttles changing invalid bearer values by IP", async () => {
    const limiter = new SlidingWindowRateLimiter(2, 1_000, () => 0);
    const middleware = createRateLimitMiddleware(async () => true, limiter);
    for (let index = 0; index < 2; index += 1) {
      const response = stubResponse();
      await middleware(stubRequest(`Bearer invalid-${index}`), response);
      expect(response.status).toBe(0);
    }
    const response = stubResponse();
    await middleware(stubRequest("Bearer invalid-final"), response);
    expect(response.status).toBe(429);
    expect(limiter.size).toBe(1);
  });
});

describe("parseRateLimitPerSecond", () => {
  it("defaults to 100", () => {
    expect(DEFAULT_RATE_LIMIT_PER_SECOND).toBe(100);
    expect(parseRateLimitPerSecond(undefined)).toBe(100);
  });

  it("parses configured values and rejects invalid ones", () => {
    expect(parseRateLimitPerSecond("250")).toBe(250);
    expect(() => parseRateLimitPerSecond("0")).toThrow("COLLAB_RATE_LIMIT_PER_SECOND");
    expect(() => parseRateLimitPerSecond("abc")).toThrow("COLLAB_RATE_LIMIT_PER_SECOND");
  });
});
