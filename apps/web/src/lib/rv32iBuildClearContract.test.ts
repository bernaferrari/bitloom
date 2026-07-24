
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { markCoreLabPass, resetCoreLabPass } from "./coreLabGate";
import {
  nextLabPathStep,
  stageClearEvent,
  firstLabPathStep,
  CURRICULUM_STAGES,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const seedSrc = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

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
  "sf.regfile2", "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake",
  "sf.rv-decode",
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

describe("sf.rv32i-build Stage 5 boss", () => {
  beforeEach(() => {
    try {
      resetCoreLabPass();
    } catch {
      /* */
    }
  });
  afterEach(() => {
    try {
      resetCoreLabPass();
    } catch {
      /* */
    }
  });

  it("seed places labeled blocks without free spine wires", () => {
    expect(CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!.bossId).toBe("sf.rv32i-build");
    expect(nextLabPathStep(prior, "sf.rv-decode")).toBe("sf.rv32i-build");
    const b = seedSrc.split('kind === "rv32i-build"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/label: lab/);
    expect(b).toMatch(/PC/);
    expect(b).not.toMatch(/addWire/);
    expect(buildScaffoldHint(missionById("sf.rv32i-build")!)).toMatch(/Wire|spine|Core lab/i);
  });

  it("blocks alone fail; spine without core fails; wired+core clears; explain required before pipeline", () => {
    const m = missionById("sf.rv32i-build")!;
    expect(checkMission(m, buildBlocks, [] as never[]).ok).toBe(false);
    expect(checkMission(m, buildBlocks, [] as never[]).message || "").toMatch(/Wire|spine/i);
    const noCore = checkMission(m, buildBlocks, spineWires);
    expect(noCore.ok).toBe(false);
    expect(noCore.message || "").toMatch(/Core lab|Sum/i);
    markCoreLabPass("sum3");
    const ok = checkMission(m, buildBlocks, spineWires);
    expect(ok.ok, ok.message).toBe(true);
    const before = prior;
    const afterBuild = [...prior, "sf.rv32i-build"];
    expect(stageClearEvent(before, afterBuild)).toBeNull();
    expect(nextLabPathStep(afterBuild, "sf.rv32i-build")).toBe("sf.rv-explain");
    expect(stageClearEvent(afterBuild, [...afterBuild, "sf.rv-explain"])).toBeNull();
    const after = [...afterBuild, "sf.rv-explain", "sf.x86-micro"];
    const ev = stageClearEvent(afterBuild, after)!;
    expect(ev.cleared.id).toBe("rv32i_build");
    expect(ev.next?.id).toBe("pipeline");
    expect(firstLabPathStep(ev.next!)).toBe("sf.forward-mux");
  });
});
