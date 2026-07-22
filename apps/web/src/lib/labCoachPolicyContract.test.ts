import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  labCoachDockAllowed,
  primaryNextAction,
  primaryNextVerb,
  LAB_COACH_OPEN_AFTER_CLEARS,
  labCoachOpenAfterClears,
  orderLabCoachTabs,
  preferredLabCoachTab,
  LAB_COACH_TAB_CAP,
} from "./labCoachPolicy";
// verb helper covered via primaryNextAction.verb

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("lab coach first-hour policy", () => {
  it("keeps early boolean labs dock-quiet", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.and", 1)).toBe(false);
    expect(labCoachDockAllowed("sf.mux21", 2)).toBe(false);
    expect(labCoachDockAllowed("sf.cmos-inv", 0)).toBe(true);
    expect(labCoachDockAllowed("sf.and", LAB_COACH_OPEN_AFTER_CLEARS)).toBe(true);
  });

  it("primary next walks onboard order", () => {
    const a = primaryNextAction({ onboardDone: [], needsPredict: true });
    expect(a?.id).toBe("open_quest");
    const b = primaryNextAction({
      onboardDone: ["open_quest"],
      needsPredict: true,
      predictionLocked: false,
    });
    expect(b?.id).toBe("predict");
    const c = primaryNextAction({
      onboardDone: ["open_quest", "predict", "place_or_seed", "test_structure", "next_mission"],
      onboardDismissed: false,
    });
    expect(c).toBeNull();
  });

  it("orders and caps lab coach tabs", () => {
    expect(LAB_COACH_TAB_CAP).toBe(1);
    expect(preferredLabCoachTab("sf.handshake")).toBe("hs");
    const o = orderLabCoachTabs({
      tabs: [{ id: "rv" }, { id: "hs" }, { id: "bits" }, { id: "seq" }],
      missionId: "sf.handshake",
      expanded: false,
    });
    expect(o).toHaveLength(1);
    expect(o[0]!.id).toBe("hs");
    const ox = orderLabCoachTabs({
      tabs: [{ id: "rv" }, { id: "hs" }, { id: "bits" }, { id: "seq" }],
      missionId: "sf.handshake",
      expanded: true,
    });
    expect(ox.length).toBe(4);
  });

  it("studio gates dock and surfaces primary next", () => {
    expect(app).toMatch(/labCoachDockAllowed/);
    expect(app).toMatch(/primaryNextAction/);
    expect(app).toMatch(/data-primary-next/);
    expect(app).toMatch(/runPrimaryNext/);
    expect(app).toMatch(/data-primary-next-verb/);
    expect(primaryNextVerb("open_quest")).toBe("open_quest");
    expect(primaryNextAction({ onboardDone: [] })?.verb).toBe("open_quest");
  });

  it("gentle opens earlier, hardline later", () => {
    expect(labCoachOpenAfterClears("gentle")).toBe(3);
    expect(labCoachOpenAfterClears("standard")).toBe(LAB_COACH_OPEN_AFTER_CLEARS);
    expect(labCoachOpenAfterClears("hardline")).toBe(8);
    expect(labCoachDockAllowed("sf.and", 3, "gentle")).toBe(true);
    expect(labCoachDockAllowed("sf.and", 3, "standard")).toBe(false);
    expect(labCoachDockAllowed("sf.and", 5, "hardline")).toBe(false);
    expect(labCoachDockAllowed("sf.and", 8, "hardline")).toBe(true);
  });
});
