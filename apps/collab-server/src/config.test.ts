import { describe, expect, it } from "vitest";
import { readServerEnvironment } from "./config";

const BASE = {
  COLLAB_SECRET: "room-secret-with-at-least-thirty-two-characters",
  COLLAB_IDENTITY_SECRET: "identity-secret-with-at-least-thirty-two-characters",
};

describe("collaboration server configuration", () => {
  it("enables shared Redis mode only when explicitly configured", () => {
    expect(readServerEnvironment(BASE).redisUrl).toBeNull();
    expect(readServerEnvironment({ ...BASE, COLLAB_REDIS_URL: " redis://redis.internal:6379 " }).redisUrl)
      .toBe("redis://redis.internal:6379");
  });

  it("rejects incomplete bootstrap room configuration", () => {
    expect(() => readServerEnvironment({ ...BASE, COLLAB_BOOTSTRAP_ROOM_ID: "room-a" }))
      .toThrow("bootstrap room and owner must be configured together");
  });
});
