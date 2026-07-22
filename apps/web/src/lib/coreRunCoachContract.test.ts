import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildCoreRunSnap,
  isCoreRunCoachMission,
  nextCoreDemo,
} from "./coreRunCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("core lab run coach", () => {
  it("sum3 yields x5=6", () => {
    const s = buildCoreRunSnap({ demoId: "sum3", mode: "single", ran: true });
    expect(s.result?.halted).toBe(true);
    expect(s.result?.regs[5]).toBe(6);
    expect(s.expectOk).toBe(true);
    expect(nextCoreDemo("load_use")).toBe("sum3");
  });

  it("mission + policy", () => {
    expect(isCoreRunCoachMission("sf.rv32i-sum")).toBe(true);
    expect(preferredLabCoachTab("sf.rv32i-sum")).toBe("run");
    expect(labCoachDockAllowed("sf.rv32i-sum", 0)).toBe(true);
  });

  it("dock mounts run face", () => {
    expect(dock).toMatch(/data-corerun-coach/);
    expect(dock).toMatch(/data-run-go/);
    expect(dock).toMatch(/data-run-source/);
    expect(dock).toMatch(/labCoachTab\(\) === "run"/);
  });
});
