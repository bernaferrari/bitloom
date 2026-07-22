
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  loadPathDelayed,
  markStageForPathDelay,
  pathDelayedReady,
  markPathDelayedComplete,
} from "./delayedRetrieval";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("path delayed retrieval CTA", () => {
  beforeEach(() => {
    localStorage.removeItem("circuit-studio.delayed.path.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
  });

  it("studio offers open quiz when ready and marks complete", () => {
    expect(appSrc).toMatch(/data-path-delayed-open/);
    expect(appSrc).toMatch(/markPathDelayedComplete/);
    expect(appSrc).toMatch(/quiz\?mode=path/);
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
