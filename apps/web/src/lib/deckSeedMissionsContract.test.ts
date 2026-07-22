import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { missionTrackOf } from "./missionTrack";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

const DECK_SEED_MISSIONS = ["sf.alu-or", "sf.counter4", "sf.alu-w4", "sf.rv32i-build"] as const;

describe("deck seed missions + explain handoff", () => {
  it("keeps first-hour calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("deck seed missions have starter seeds and honest tracks", () => {
    for (const id of DECK_SEED_MISSIONS) {
      const m = missionById(id);
      expect(m, id).toBeTruthy();
      expect(m!.seed, id).toBeTruthy();
      const kind = String(m!.seed);
      expect(seeds).toMatch(new RegExp(`kind === "${kind}"`));
    }
    expect(missionTrackOf(missionById("sf.rv32i-build")!)).toBe("build");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint" })).toBe("explain");
    expect(app).toMatch(/data-lab-hint/);
    expect(app).toMatch(/data-lab-hint-track/);
    expect(app).toMatch(/data-lab-hint-tip/);
    expect(app).toMatch(/spine\.nextExplainTip/);
    expect(app).toMatch(/spine\.nextRunTip/);
    expect(app).toMatch(/spine\.nextBuildTip/);
    expect(app).toMatch(/nextLabPathStep/);
    expect(app).toMatch(/setLabHint/);
  });
});
