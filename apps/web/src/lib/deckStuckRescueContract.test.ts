import { describe, expect, it } from "vitest";
import { needsSeedRescue } from "./firstHour";
import { missionById } from "./missions";

describe("Deck + stuck rescue stranger surface", () => {
  it("seed rescue understands I/O-only after commit", () => {
    const m = missionById("sf.and")!;
    expect(
      needsSeedRescue({
        mission: m,
        componentCount: 3,
        gateCount: 0,
        predictionLocked: true,
      }),
    ).toBe(true);
  });
});
