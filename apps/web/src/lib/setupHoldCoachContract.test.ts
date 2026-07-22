import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildSetupHoldSnap,
  isSetupHoldCoachMission,
  nextSetupHoldPhase,
} from "./setupHoldCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("setup/hold capture coach", () => {
  it("flags violations on bad beats", () => {
    expect(buildSetupHoldSnap("hold_fail").holdOk).toBe(false);
    expect(buildSetupHoldSnap("setup_fail").setupOk).toBe(false);
    expect(buildSetupHoldSnap("at_edge").q).toBe(1);
    expect(nextSetupHoldPhase("setup_fail")).toBe("idle");
  });

  it("mission + policy (not plain delay/seq)", () => {
    expect(isSetupHoldCoachMission("sf.setup-live")).toBe(true);
    expect(preferredLabCoachTab("sf.setup-live")).toBe("su");
    expect(preferredLabCoachTab("sf.setup-hold")).toBe("su");
    expect(labCoachDockAllowed("sf.setup-live", 0)).toBe(true);
    expect(labCoachDockAllowed("sf.reg-hold", 0)).toBe(true);
  });

  it("dock mounts S/H face", () => {
    expect(dock).toMatch(/data-setuphold-coach/);
    expect(dock).toMatch(/data-su-next/);
    expect(dock).toMatch(/data-su-contract/);
    expect(dock).toMatch(/labCoachTab\(\) === "su"/);
  });
});
