import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMuxSnap, muxY } from "./muxCoach";
import { buildBranchPcSnap, nextPc } from "./branchPcCoach";
import { notTipForMission } from "./notTip";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("mux + next-PC coach UI", () => {
  it("S picks A or B", () => {
    expect(muxY(0, 1, 0)).toBe(0);
    expect(muxY(0, 1, 1)).toBe(1);
    expect(buildMuxSnap(1, 0, 1).formula).toMatch(/B/);
  });

  it("taken steers to TGT", () => {
    expect(nextPc(0x100, 0x200, false)).toBe(0x104);
    expect(nextPc(0x100, 0x200, true)).toBe(0x200);
    expect(buildBranchPcSnap({ pc: 0x10, tgt: 0x80, taken: true }).next).toBe(0x80);
  });

  it("dock + tip", () => {
    expect(preferredLabCoachTab("sf.mux21")).toBe("mux");
    expect(preferredLabCoachTab("sf.branch-pc")).toBe("npc");
    expect(notTipForMission("sf.branch-pc")!.goal).toMatch(/NEXT|mux/i);
    expect(dock).toMatch(/data-mux-path/);
    expect(dock).toMatch(/data-mux-formula/);
    expect(dock).toMatch(/data-mux-prove/);
    expect(dock).toMatch(/data-mux-blurb/);
    expect(dock).toMatch(/data-npc-formula/);
    expect(dock).toMatch(/data-npc-take-demo/);
    expect(dock).toMatch(/data-npc-blurb/);
    expect(dock).toMatch(/data-npc-vals/);
  });
});
