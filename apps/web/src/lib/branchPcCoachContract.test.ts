import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildBranchPcSnap,
  isBranchPcCoachMission,
  nextPc,
} from "./branchPcCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("Next-PC branch mux coach", () => {
  it("taken vs fall-through", () => {
    expect(nextPc(0x100, 0x140, false)).toBe(0x104);
    expect(nextPc(0x100, 0x140, true)).toBe(0x140);
    expect(buildBranchPcSnap({ pc: 0x100, tgt: 0x200, taken: true }).formula).toMatch(
      /TGT/,
    );
  });

  it("mission + policy (not plain mux/rv)", () => {
    expect(isBranchPcCoachMission("sf.branch-pc")).toBe(true);
    expect(preferredLabCoachTab("sf.branch-pc")).toBe("npc");
    expect(labCoachDockAllowed("sf.branch-pc", 0)).toBe(true);
  });

  it("dock mounts NPC face", () => {
    expect(dock).toMatch(/data-npc-coach/);
    expect(dock).toMatch(/data-npc-taken/);
    expect(dock).toMatch(/data-npc-formula/);
    expect(dock).toMatch(/labCoachTab\(\) === "npc"/);
  });
});
