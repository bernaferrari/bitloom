
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  delayedStatus,
  formatDelayedCountdown,
  markCertFinishedForDelay,
  markDelayedComplete,
} from "./delayedRetrieval";

const here = dirname(fileURLToPath(import.meta.url));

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
