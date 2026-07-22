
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
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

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
    expect(panel).toMatch(/data-delayed-countdown/);
    expect(panel).toMatch(/data-delayed-home/);
    expect(panel).not.toMatch(/delayed\.debug=1 to test/);
    expect(home).toMatch(/data-home-delayed-status/);
    expect(home).toMatch(/formatDelayedCountdown/);
  });
});
