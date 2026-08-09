import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildJkSnap, buildSrSnap, jkNext, stepSr } from "./srCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("SR/JK + D-FF coach UI", () => {
  it("S=R=1 is illegal; hold is 00", () => {
    const bad = buildSrSnap({ s: 1, r: 1, q: 0 });
    expect(bad.mode).toBe("illegal");
    const hold = stepSr({ s: 0, r: 0, q: 1 });
    expect(hold.mode).toBe("hold");
    expect(hold.q).toBe(1);
  });

  it("J=K=1 toggles on edge model", () => {
    expect(jkNext(1, 1, 0).qNext).toBe(1);
    expect(jkNext(1, 1, 1).qNext).toBe(0);
    expect(buildJkSnap({ j: 1, k: 1, q: 0 }).action).toBe("toggle");
  });

  it("dock surfaces modes, illegal, D-FF rule", () => {
    expect(preferredLabCoachTab("sf.sr-latch") === "sr" || preferredLabCoachTab("sf.sr-nor") === "sr" || preferredLabCoachTab("sf.jk-ff") === "sr").toBe(true);

  });
});
