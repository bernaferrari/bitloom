import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { checkMission, missionById, scoreBlueprintAnswer } from "./missions";
import { markCoreLabPass, resetCoreLabPass, coreLabPassed } from "./coreLabGate";
import {
  CURRICULUM_STAGES,
  firstLabPathStep,
  nextLabPathStep,
  stageClearEvent,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
  "sf.ring3",
  "sf.edge-rise",
  "sf.traffic",
  "sf.mutex-light",
  "sf.seq-10",
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.setup-live",
  "sf.setup-hold",
  "sf.two-ff",
  "sf.meta-sync",
  "sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4",
  "sf.add2",
  "sf.add-w4",
  "sf.cla-idea",
  "sf.reg-w4",
  "sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1",
  "sf.branch-pc",
  "sf.mem-bit",
  "sf.regfile2",
  "sf.tag-hit",
  "sf.cache-hit",
  "sf.ready-valid",
  "sf.handshake",
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

const buildBlocks = [
  { id: "pc", typeId: "C-CODE", x: 200, y: 120, label: "PC", code: "y=a" },
  { id: "imem", typeId: "C-CODE", x: 360, y: 120, label: "IMEM", code: "y=a" },
  { id: "rf", typeId: "C-CODE", x: 520, y: 120, label: "REGFILE", code: "y=a" },
  { id: "alu", typeId: "C-CODE", x: 680, y: 120, label: "ALU", code: "y=a" },
  { id: "dmem", typeId: "C-CODE", x: 680, y: 260, label: "DMEM", code: "y=a" },
  { id: "wb", typeId: "C-CODE", x: 520, y: 260, label: "WB_MUX", code: "y=a" },
  { id: "a", typeId: "C-INPUT", x: 80, y: 200, label: "A" },
  { id: "y", typeId: "C-LED", x: 840, y: 200, label: "Y" },
  { id: "buf", typeId: "C-BUF", x: 200, y: 200 },
] as never[];

const spineWires = [
  W("w0", [108, 214, 200, 214]),
  W("w1", [248, 214, 840, 214]),
  W("e1", [240, 148, 400, 148]),
  W("e2", [400, 148, 560, 148]),
  W("e3", [560, 148, 720, 148]),
  W("e4", [720, 148, 720, 288]),
  W("e5", [720, 288, 560, 288]),
] as never[];

describe("RV32I lab path", () => {
  beforeEach(() => {
    try {
      resetCoreLabPass();
    } catch {
      /* ignore */
    }
  });
  afterEach(() => {
    try {
      resetCoreLabPass();
    } catch {
      /* ignore */
    }
  });

  it("rv-decode mux seed geometry scores", () => {
    const m = missionById("sf.rv-decode")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 140, y: 170, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 140, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 140, y: 320, label: "S" },
      { id: "x", typeId: "C-XOR", x: 320, y: 170 },
      { id: "o", typeId: "C-OR", x: 320, y: 260 },
      { id: "m", typeId: "C-MUX2", x: 500, y: 210 },
      { id: "y", typeId: "C-LED", x: 660, y: 218, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [168, 184, 320, 182]),
      W("w2", [168, 254, 320, 198]),
      W("w3", [168, 184, 320, 272]),
      W("w4", [168, 254, 320, 288]),
      W("w5", [368, 190, 500, 220]),
      W("w6", [368, 280, 500, 232]),
      W("w7", [168, 334, 500, 244]),
      W("w8", [552, 232, 660, 232]),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("rv32i-build needs spine + core lab", () => {
    const m = missionById("sf.rv32i-build")!;
    const noCore = checkMission(m, buildBlocks, spineWires);
    expect(noCore.ok).toBe(false);
    expect(noCore.message || "").toMatch(/Core lab|Sum/i);
    markCoreLabPass("sum3");
    expect(coreLabPassed("sum3")).toBe(true);
    const ok = checkMission(m, buildBlocks, spineWires);
    expect(ok.ok, ok.message).toBe(true);
  });

  it("rv-explain blueprint accepts spine defense", () => {
    const m = missionById("sf.rv-explain")!;
    const r = scoreBlueprintAnswer(
      "PC addresses IMEM. IMEM returns the instruction. Regfile is read in decode. ALU executes. DMEM is memory stage. WB writeback writes rd. This scaffold is NOT a full gate-level core.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("rv32i-sum clears after core lab pass", () => {
    const m = missionById("sf.rv32i-sum")!;
    expect(checkMission(m, [], []).ok).toBe(false);
    markCoreLabPass("sum3");
    expect(checkMission(m, [], []).ok).toBe(true);
  });

  it("lab path and stage clear → pipeline (build + oral; Core lab already on cert)", () => {
    expect(nextLabPathStep(prior)).toBe("sf.rv-decode");
    // requiredIds include sf.rv32i-sum, but cert already completed Core lab sum
    const before = [...prior, "sf.rv-decode"];
    const afterBuild = [...before, "sf.rv32i-build"];
    expect(stageClearEvent(before, afterBuild)).toBeNull();
    expect(stageClearEvent(afterBuild, [...afterBuild, "sf.rv-explain"])).toBeNull();
    const after = [...afterBuild, "sf.rv-explain", "sf.x86-micro"];
    const ev = stageClearEvent(afterBuild, after)!;
    expect(ev.cleared.id).toBe("rv32i_build");
    expect(ev.next?.id).toBe("pipeline");
    expect(firstLabPathStep(ev.next!)).toBe("sf.forward-mux");
    const st = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(st.requiredIds).toEqual([
      "sf.rv-decode",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.x86-micro",
      "sf.rv32i-sum",
    ]);
    expect(CERTIFICATION_CAPSULE_IDS).toContain("sf.rv32i-sum");
  });
});
