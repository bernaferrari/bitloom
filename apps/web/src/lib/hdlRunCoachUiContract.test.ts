import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildHdlSnap } from "./hdlCoach";
import { buildCoreRunSnap } from "./coreRunCoach";
import { notTipForMission } from "./notTip";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("HDL + core-run coach UI", () => {
  it("signature drives pin counts", () => {
    const s = buildHdlSnap("pins_count");
    expect(s.inputs).toEqual(["a", "b", "c"]);
    expect(s.outputs).toEqual(["y", "z"]);
    expect(s.pinLine).toMatch(/3/);
  });

  it("run sum3 can pass expects", () => {
    const s = buildCoreRunSnap({ demoId: "sum3", mode: "single", ran: true });
    expect(s.result).not.toBeNull();
    expect(s.expectOk).toBe(true);
    expect(s.result!.instructions).toBeGreaterThan(0);
  });

  it("dock + code-and tip", () => {
    expect(preferredLabCoachTab("sf.code-and")).toBe("hdl");
    expect(preferredLabCoachTab("sf.rv32i-sum")).toBe("run");
    expect(notTipForMission("sf.code-and")!.goal).toMatch(/port|def|pin/i);
    expect(dock).toMatch(/data-hdl-in/);
    expect(dock).toMatch(/data-hdl-out/);
    expect(dock).toMatch(/data-hdl-takeaway/);
    expect(dock).toMatch(/data-hdl-blurb/);
    expect(dock).toMatch(/data-run-stats/);
    expect(dock).toMatch(/data-run-cpi/);
    expect(dock).toMatch(/data-run-go/);
    expect(dock).toMatch(/data-run-takeaway/);
  });
});
