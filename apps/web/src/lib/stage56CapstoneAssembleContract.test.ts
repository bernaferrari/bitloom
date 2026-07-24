
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, modelBlueprintAnswer, scoreBlueprintAnswer } from "./missions";
import {
  rvDecodeTextbookPlan,
  rv32iBuildSpineWires,
} from "./firstHour";
import { markCoreLabPass, resetCoreLabPass } from "./coreLabGate";
import { stageClearEvent, highestClearedStageIndex, CURRICULUM_STAGES } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


const throughStructure = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or","sf.or-cover","sf.kmap2","sf.pla-sop","sf.pri-enc","sf.dec24","sf.rom-lut","sf.cmp-gt","sf.fp-order","sf.shift2",
  "sf.counter2",
  "sf.counter4","sf.gray2","sf.ring3","sf.edge-rise", "sf.traffic","sf.mutex-light","sf.seq-10","sf.sr-nor","sf.jk-ff","sf.fsm-toggle","sf.setup-live","sf.setup-hold","sf.two-ff","sf.meta-sync","sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4","sf.add2","sf.add-w4","sf.cla-idea","sf.reg-w4","sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1","sf.branch-pc","sf.mem-bit","sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake",
];

describe("stage 5–6 curriculum capstone coaches", () => {
  beforeEach(() => {
    try { resetCoreLabPass(); } catch { /* */ }
  });
  afterEach(() => {
    try { resetCoreLabPass(); } catch { /* */ }
  });

  it("rv-decode plan clears", () => {
    const io = [
      { id: "a", typeId: "C-INPUT", x: 140, y: 170, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 140, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 140, y: 320, label: "S" },
      { id: "y", typeId: "C-LED", x: 660, y: 218, label: "Y" },
    ];
    const plan = rvDecodeTextbookPlan(io)!;
    const comps = [
      ...io,
      { id: "x", typeId: "C-XOR", x: 320, y: 160 },
      { id: "o", typeId: "C-OR", x: 320, y: 260 },
      { id: "m", typeId: "C-MUX2", x: 500, y: 200 },
    ];
    const wires = plan.wires.map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    expect(checkMission(missionById("sf.rv-decode")!, comps as never[], wires as never[]).ok).toBe(true);
  });

  it("rv32i-build spine+core then explain clears stage into pipeline", () => {
    const blocks = [
      { id: "pc", typeId: "C-CODE", x: 200, y: 120, label: "PC", code: "y=a" },
      { id: "imem", typeId: "C-CODE", x: 360, y: 120, label: "IMEM", code: "y=a" },
      { id: "rf", typeId: "C-CODE", x: 520, y: 120, label: "REGFILE", code: "y=a" },
      { id: "alu", typeId: "C-CODE", x: 680, y: 120, label: "ALU", code: "y=a" },
      { id: "dmem", typeId: "C-CODE", x: 680, y: 260, label: "DMEM", code: "y=a" },
      { id: "wb", typeId: "C-CODE", x: 520, y: 260, label: "WB_MUX", code: "y=a" },
      { id: "a", typeId: "C-INPUT", x: 80, y: 200, label: "A" },
      { id: "y", typeId: "C-LED", x: 840, y: 200, label: "Y" },
      { id: "buf", typeId: "C-BUF", x: 200, y: 200 },
    ];
    const wires = rv32iBuildSpineWires().map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    markCoreLabPass("sum3");
    const r = checkMission(missionById("sf.rv32i-build")!, blocks as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
    const before = [...throughStructure, "sf.rv-decode"];
    expect(stageClearEvent(before, [...before, "sf.rv32i-build"])).toBeNull();
    expect(
      stageClearEvent(
        [...before, "sf.rv32i-build"],
        [...before, "sf.rv32i-build", "sf.rv-explain"],
      ),
    ).toBeNull();
    const ev = stageClearEvent(
      [...before, "sf.rv32i-build", "sf.rv-explain"],
      [...before, "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro"],
    )!;
    expect(ev.cleared.id).toBe("rv32i_build");
    expect(ev.next?.id).toBe("pipeline");
  });

  it("stage6 blueprints + full spine UI", () => {
    for (const id of ["sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum", "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect", "sf.path-synth"] as const) {
      const m = missionById(id)!;
      expect(scoreBlueprintAnswer(modelBlueprintAnswer(m.blueprint!), m.blueprint!).ok).toBe(true);
    }
    const full = [
      ...throughStructure,
      "sf.rv-decode","sf.rv32i-build","sf.rv-explain","sf.x86-micro","sf.rv32i-sum",
      "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax", "sf.cpi-reflect","sf.path-synth",
    ];
    expect(highestClearedStageIndex(full)).toBeGreaterThanOrEqual(CURRICULUM_STAGES.length - 1);
    expect(appSrcAll).toMatch(/Assemble RV opcode lanes/);
    expect(appSrcAll).toMatch(/Wire spine · run Core Sum 1\.\.3/);
    expect(appSrcAll).toMatch(/Explain RV spine · submit/);
    expect(appSrcAll).toMatch(/Fill hazard notes · submit/);
    expect(appSrcAll).toMatch(/Fill CPI defense · submit/);
    expect(appSrcAll).toMatch(/rvDecodeTextbookPlan/);
    expect(appSrcAll).toMatch(/rv32iBuildSpineWires/);
  });
});
