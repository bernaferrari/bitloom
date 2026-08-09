import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildMetaSnap,
  forceMetaSample,
  initialMetaState,
  stepMetaClock,
  toggleAsync,
} from "./metaCoach";

const here = dirname(fileURLToPath(import.meta.url));

describe("meta two-flop coach UI", () => {
  it("runs async -> clock chain", () => {
    let s = initialMetaState();
    s = toggleAsync(s);
    expect(s.asyncIn).toBe(true);
    s = stepMetaClock(s);
    expect(s.beats).toBeGreaterThanOrEqual(1);
    const snap = buildMetaSnap(s);
    expect(snap.whyTwo.toLowerCase()).toMatch(/two|ff|meta/);
    s = forceMetaSample(s);
    expect(["0", "1", "M"]).toContain(String(s.ff1));
  });

});
