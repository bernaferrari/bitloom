import { describe, expect, it, beforeEach } from "vitest";
import {
  loadPathDelayed,
  markStageForPathDelay,
  pathDelayedReady,
  markPathDelayedComplete,
} from "./delayedRetrieval";

describe("path delayed retrieval CTA", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.delayed.path.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
  });

  it("cooldown then complete", () => {
    expect(pathDelayedReady()).toBe(false);
    markStageForPathDelay("boolean");
    expect(loadPathDelayed().stageId).toBe("boolean");
    expect(pathDelayedReady(Date.now())).toBe(false);
    const later = (loadPathDelayed().unlockedAt ?? 0) + 1000 * 60 * 60 * 13;
    expect(pathDelayedReady(later)).toBe(true);
    markPathDelayedComplete();
    expect(loadPathDelayed().completedAt).toBeTruthy();
    expect(pathDelayedReady(later)).toBe(false);
  });
});
