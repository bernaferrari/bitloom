
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { needsSeedRescue } from "./firstHour";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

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
