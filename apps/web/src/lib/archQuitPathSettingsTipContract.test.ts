import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("arch + quit + lab path + settings tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches ISA honesty, quit save, path order, backup", () => {
    expect(app).toMatch(/data-arch-panel/);
    expect(app).toMatch(/data-arch-tip/);
    expect(app).toMatch(/arch\.tipGoal/);
    expect(app).toMatch(/arch\.tipBlurb/);
    expect(app).toMatch(/data-quit-home/);
    expect(app).toMatch(/data-quit-tip/);
    expect(app).toMatch(/data-quit-tip/);
    expect(app).toMatch(/data-stage-lab-path/);
    expect(app).toMatch(/data-stage-lab-path-tip/);
    expect(app).toMatch(/spine\.labPathTip/);
    expect(app).toMatch(/data-cloud-disclaimer/);
    expect(app).toMatch(/data-settings-backup-tip/);
    expect(app).toMatch(/settings\.backupTipGoal/);
    expect(app).toMatch(/settings\.backupTipBlurb/);
  });
});
