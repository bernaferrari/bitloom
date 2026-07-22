import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("deck comfort settings tip", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("settings teach mute, motion, deck layout, scale", () => {
    expect(app).toMatch(/data-settings-mute/);
    expect(app).toMatch(/data-settings-reduce-motion/);
    expect(app).toMatch(/data-settings-deck/);
    expect(app).toMatch(/data-settings-deck-tip/);
    expect(app).toMatch(/settings\.deckTipGoal/);
    expect(app).toMatch(/settings\.deckTipBlurb/);
    expect(app).toMatch(/data-ui-scale/);
    expect(app).toMatch(/data-reduce-motion/);
    expect(app).toMatch(/data-deck-mode/);
  });
});
