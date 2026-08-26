import { describe, expect, it, beforeEach } from "vitest";
import { delayedReadyOrDebug, delayedStatus, markCertFinishedForDelay } from "./delayedRetrieval";

describe("delayed retrieval + share stranger path", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("home delayed link and debug-ready path", () => {
    markCertFinishedForDelay();
    localStorage.setItem("circuit-studio.delayed.debug", "1");
    expect(delayedReadyOrDebug()).toBe(true);
    expect(["cooldown", "ready"]).toContain(delayedStatus());
  });
});
