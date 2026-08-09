
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  needsCoreLabSum,
  needsFirstLightWireBridge,
  needsRegHoldWireBridge,
  regHoldBridgeSegments,
} from "./firstHour";
import { DEMO_PROGRAMS, runProgram, checkExpect } from "./rv32iMini";
import { markCoreLabPass, coreLabPassed, resetCoreLabPass } from "./coreLabGate";

const here = dirname(fileURLToPath(import.meta.url));

const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs

describe("post-boss cert stranger CTAs", () => {
  it("reg-hold bridge + timing first-light", () => {
    const board = [
      { id: "d", typeId: "C-INPUT", x: 180, y: 200, label: "D" },
      { id: "c", typeId: "C-INPUT", x: 180, y: 280, label: "CLK" },
      { id: "r", typeId: "C-REGISTER", x: 360, y: 200 },
      { id: "q", typeId: "C-LED", x: 560, y: 208, label: "Q" },
    ];
    expect(needsRegHoldWireBridge("sf.reg-hold", board, [])).toBe(true);
    const segs = regHoldBridgeSegments(board)!;
    expect(segs.dToReg[0]).toEqual({ x: 208, y: 214 });
    expect(needsFirstLightWireBridge("sf.timing-delay", [
      { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
      { id: "n", typeId: "C-NOT", x: 360, y: 220 },
      { id: "y", typeId: "C-LED", x: 560, y: 220, label: "Y" },
    ], [])).toBe(true);
  });

  it("core lab sum3 is runnable and marks pass", () => {
    resetCoreLabPass();
    expect(needsCoreLabSum("sf.rv32i-sum", false)).toBe(true);
    const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3")!;
    const r = runProgram(demo.source, "single");
    expect(checkExpect(r, demo.expect!).ok).toBe(true);
    markCoreLabPass("sum3");
    expect(coreLabPassed("sum3")).toBe(true);

  });
});
