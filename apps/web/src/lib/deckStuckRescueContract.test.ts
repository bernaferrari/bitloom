
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { needsSeedRescue } from "./firstHour";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Deck + stuck rescue stranger surface", () => {
  it("deck mode shows controller hint without physical pad", () => {
    expect(app).toMatch(/gamepadConnected\(\) \|\| deckMode\(\)/);
    expect(app).toMatch(/data-gamepad-hint/);
    expect(app).toMatch(/Deck layout|banner\.deckHint/);
  });

  it("predict-first mash escalates to stuck help", () => {
    expect(app).toMatch(/predict-first/);
    expect(app).toMatch(/Test blocked|stuck\.predictTitle/);
  });

  it("stuck help outranks postboss coach", () => {
    expect(app).toMatch(/if \(stuckOpen\(\)\) return false/);
    expect(app).toMatch(/data-stuck-help/);
    expect(app).toMatch(/data-stuck-reseed/);
  });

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
    expect(app).toMatch(/gateCount:/);
  });
});
