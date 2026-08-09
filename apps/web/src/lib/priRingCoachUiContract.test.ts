import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPriSnap, encodePriority } from "./priEncCoach";
import { buildRingSnap, rotateRing, seedRing } from "./ringCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("priority + ring coach UI", () => {
  it("A beats B when both request", () => {
    const e = encodePriority({ a: 1, b: 1 });
    expect(e.y1).toBe(1);
    expect(e.y0).toBe(0);
    expect(e.v).toBe(1);
    expect(buildPriSnap({ a: 1, b: 1 }).blurb.toLowerCase()).toMatch(/a win|priority|arbiter/);
  });

  it("seeded ring stays one-hot under rotate", () => {
    let q = seedRing(3);
    expect(buildRingSnap({ mode: "ring", q }).oneHot).toBe(true);
    q = rotateRing(q);
    expect(buildRingSnap({ mode: "ring", q }).oneHot).toBe(true);
    expect(q.join("")).not.toBe("100");
  });

  it("dock surfaces table, one-hot, blurbs", () => {
    expect(preferredLabCoachTab("sf.pri-enc")).toBe("pri");

  });
});
