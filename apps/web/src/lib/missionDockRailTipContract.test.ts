import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/MissionDock.tsx"), "utf8");
const rail = readFileSync(join(here, "../editor/MissionRailHost.tsx"), "utf8");

describe("mission dock cleared + free-play rail tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches post-clear and free-play entry", () => {
    expect(dock).toMatch(/data-mission-dock="cleared"/);
    expect(dock).toMatch(/data-dock-cleared-tip/);
    expect(dock).toMatch(/dock\.clearedTip/);
    expect(dock).toMatch(/dock\.clearedPathTip/);
    expect(rail).toMatch(/data-free-play-rail/);
    expect(rail).toMatch(/data-free-play-rail-tip/);
    expect(rail).toMatch(/rail\.freePlayTip/);
    expect(rail).toMatch(/data-free-play-rail-tip/);
  });
});
