import { describe, expect, it, beforeEach } from "vitest";
import {
  delayedStatus,
  formatDelayedCountdown,
  markCertFinishedForDelay,
  markDelayedComplete,
} from "./delayedRetrieval";

describe("delayed retrieval stranger UX", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.delayed.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
  });

  it("status helpers and no debug leak in locked UI", () => {
    expect(delayedStatus()).toBe("locked_no_cert");
    expect(formatDelayedCountdown(Date.now(), "en")).toMatch(/After cert/i);
    markCertFinishedForDelay();
    expect(delayedStatus()).toBe("cooldown");
    expect(formatDelayedCountdown()).toMatch(/h|m/);
    markDelayedComplete();
    expect(delayedStatus()).toBe("done");
  });
});
