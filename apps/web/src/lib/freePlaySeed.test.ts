
import { describe, expect, it } from "vitest";
import { missionBySeed, missionById } from "./missions";

/** Seeds that must not auto-attach cert First light when opened as playground. */
const FREEPLAY_ONLY_SEEDS = ["blank", "or"] as const;

describe("free-play seed routing", () => {
  it("or seed has no cert mission mapping", () => {
    expect(missionBySeed("or")).toBeUndefined();
  });

  it("and seed still maps to Both must agree (quest playground)", () => {
    expect(missionBySeed("and")?.id).toBe("sf.and");
  });

  it("blank/or are freeplay-only seeds", () => {
    for (const s of FREEPLAY_ONLY_SEEDS) {
      if (s === "blank") {
        expect(missionBySeed(s)).toBeUndefined();
      }
    }
    expect(missionById("sf.blink")?.seed).toBe("inverter");
  });
});
