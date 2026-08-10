import { describe, expect, it } from "vitest";
import { FixedWindowRateLimiter } from "./rateLimit";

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
