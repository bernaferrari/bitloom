import { describe, expect, it } from "vitest";
import { RedisHealth } from "./redisHealth";

describe("RedisHealth", () => {
  it("fails readiness on an outage and recovers only after bounded successes", () => {
    const events: string[] = [];
    const health = new RedisHealth(true, (event) => events.push(event.type));
    health.recordFailure(new Error("connection refused"), "storage.read");
    expect(health.snapshot()).toMatchObject({ ready: false, consecutiveFailures: 1 });
    health.recordSuccess("storage.read");
    expect(health.snapshot().ready).toBe(false);
    health.recordSuccess("storage.read");
    expect(health.snapshot()).toMatchObject({ ready: true, consecutiveFailures: 0 });
    expect(events).toEqual(["redis_failure", "redis_recovered"]);
  });

  it("does not accumulate failure counters without a bound", () => {
    const health = new RedisHealth(true);
    for (let index = 0; index < 10_000; index += 1) {
      health.recordFailure("offline", "storage.read");
    }
    expect(health.snapshot().consecutiveFailures).toBe(1_000);
  });
});
