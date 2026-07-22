import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("wire bridge + tip", () => {
  it("blink wire tip stays dock-quiet", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(notTipForMission("sf.blink")!.place.toLowerCase()).toMatch(/not|wire|place/);
  });

  it("app mounts tip beside wire-bridge CTA", () => {
    expect(app).toMatch(/data-wire-bridge/);
    expect(app).toMatch(/data-wire-bridge-tip/);
    expect(app).toMatch(/data-wire-bridge-tip-goal/);
    expect(app).toMatch(/data-wire-bridge-tip-place/);
  });
});
