import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;
const css = readFileSync(join(here, "../index.css"), "utf8");
import {
  orderLabCoachTabs,
  preferredLabCoachTab,
  LAB_COACH_TAB_CAP,
} from "./labCoachPolicy";

describe("lab coach dock", () => {
  it("studio hosts tabbed lab coach dock", () => {
    expect(app).toMatch(/data-lab-coach-dock/);
    expect(app).toMatch(/data-lab-coach-tabs/);
    expect(app).toMatch(/labCoachTab/);
    expect(app).toMatch(/labCoachTabs/);
    expect(app).toMatch(/setLabCoachTab\("pipe"\)/);
  });

  it("heavy coaches are tab-gated inside dock", () => {
    expect(app).toMatch(/labCoachTab\(\) === "pipe" && pipeSnap\(\)/);
    expect(app).toMatch(/labCoachTab\(\) === "fsm" && fsmSnap\(\)/);
    expect(app).toMatch(/labCoachTab\(\) === "cache" && cacheSnap\(\)/);
    expect(app).toMatch(/labCoachTab\(\) === "bits"/);
    expect(app).toMatch(/labCoachTab\(\) === "kmap"/);
    expect(app).toMatch(/labCoachTab\(\) === "cmos"/);
    expect(app).toMatch(/labCoachTab\(\) === "rv"/);
    expect(app).toMatch(/labCoachTab\(\) === "hs"/);
    expect(app).toMatch(/labCoachTab\(\) === "gray"/);
    expect(app).toMatch(/labCoachTab\(\) === "meta"/);
    expect(app).toMatch(/labCoachTab\(\) === "maj"/);
    expect(app).toMatch(/labCoachTab\(\) === "delay"/);
    expect(app).toMatch(/labCoachTab\(\) === "volt"/);
    expect(app).toMatch(/labCoachTab\(\) === "cla"/);
    expect(app).toMatch(/labCoachTab\(\) === "mutex"/);
    expect(app).toMatch(/labCoachTab\(\) === "pri"/);
    expect(app).toMatch(/labCoachTab\(\) === "sr"/);
    expect(app).toMatch(/labCoachTab\(\) === "rom"/);
    expect(app).toMatch(/labCoachTab\(\) === "ring"/);
    expect(app).toMatch(/labCoachTab\(\) === "fp"/);
    expect(app).toMatch(/labCoachTab\(\) === "cpi"/);
    expect(app).toMatch(/labCoachTab\(\) === "isa"/);
    expect(app).toMatch(/labCoachTab\(\) === "mux"/);
    expect(app).toMatch(/labCoachTab\(\) === "add"/);
    expect(app).toMatch(/labCoachTab\(\) === "rf"/);
    expect(app).toMatch(/labCoachTab\(\) === "alu"/);
    expect(app).toMatch(/labCoachTab\(\) === "mem"/);
    expect(app).toMatch(/labCoachTab\(\) === "shl"/);
    expect(app).toMatch(/labCoachTab\(\) === "npc"/);
    expect(app).toMatch(/labCoachTab\(\) === "hdl"/);
    expect(app).toMatch(/labCoachTab\(\) === "rip"/);
    expect(app).toMatch(/labCoachTab\(\) === "edge"/);
    expect(app).toMatch(/labCoachTab\(\) === "cnt"/);
    expect(app).toMatch(/labCoachTab\(\) === "dp"/);
    expect(app).toMatch(/labCoachTab\(\) === "su"/);
    expect(app).toMatch(/labCoachTab\(\) === "run"/);
    expect(app).toMatch(/labCoachTab\(\) === "syn"/);
    expect(app).toMatch(/labCoachTab\(\) === "nand"/);
    expect(app).toMatch(/labCoachTab\(\) === "seq"/);
  });

  it("lean chips stay on main budget HUD", () => {
    // wall + seq chips remain outside dock-only gating
    expect(app).toMatch(/data-wall-meter/);
    expect(app).toMatch(/data-seq-coach/);
    expect(css).toMatch(/data-lab-coach-dock/);
  });

  it("caps visible tabs and prefers mission domain", () => {
    expect(preferredLabCoachTab("sf.cmos-inv")).toBe("cmos");
    expect(preferredLabCoachTab("sf.gray2")).toBe("gray");
    expect(preferredLabCoachTab("sf.pipe-hazard")).toBe("pipe");
    const tabs = [
      { id: "bits" },
      { id: "cmos" },
      { id: "seq" },
      { id: "pipe" },
      { id: "gray" },
    ];
    const vis = orderLabCoachTabs({
      tabs,
      activeId: "seq",
      missionId: "sf.cmos-inv",
      expanded: false,
      cap: LAB_COACH_TAB_CAP,
    });
    expect(vis).toHaveLength(1);
    expect(vis[0]!.id).toBe("seq"); // active wins when collapsed
    const prefOnly = orderLabCoachTabs({
      tabs,
      activeId: null,
      missionId: "sf.cmos-inv",
      expanded: false,
    });
    expect(prefOnly).toHaveLength(1);
    expect(prefOnly[0]!.id).toBe("cmos");
    const all = orderLabCoachTabs({
      tabs,
      missionId: "sf.cmos-inv",
      expanded: true,
    });
    expect(all.length).toBe(tabs.length);
    expect(app).toMatch(/labCoachTabsVisible/);
    expect(app).toMatch(/data-lab-coach-more/);
    expect(app).toMatch(/lab-coach-focus-collapse/);
  });
});
