
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, modelBlueprintAnswer, scoreBlueprintAnswer } from "./missions";
import { branchPcTextbookPlan, regfile2TextbookPlan } from "./firstHour";
import { stageClearEvent } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  "sf.alu-or","sf.or-cover","sf.kmap2","sf.pla-sop","sf.pri-enc","sf.dec24","sf.rom-lut","sf.cmp-gt","sf.fp-order","sf.shift2",
  "sf.counter2",
  "sf.counter4","sf.gray2","sf.ring3","sf.edge-rise", "sf.traffic","sf.mutex-light","sf.seq-10","sf.sr-nor","sf.jk-ff","sf.fsm-toggle","sf.setup-live","sf.setup-hold","sf.two-ff","sf.meta-sync","sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4","sf.add2","sf.add-w4","sf.cla-idea","sf.reg-w4","sf.alu-w8",
  "sf.wb-mux",
  "sf.datapath1","sf.branch-pc", "sf.mem-bit","sf.regfile2", "sf.tag-hit",
];

describe("stage-4 structure stranger coaches", () => {
  it("blueprint desks pass model notes", () => {
    for (const id of ["sf.datapath1", "sf.handshake"] as const) {
      const m = missionById(id)!;
      expect(scoreBlueprintAnswer(modelBlueprintAnswer(m.blueprint!), m.blueprint!).ok).toBe(true);
    }
  });

  it("branch-pc and regfile2 plans clear", () => {
    const bIo = [
      { id: "pc4", typeId: "C-INPUT", x: 140, y: 160, label: "PC4" },
      { id: "tgt", typeId: "C-INPUT", x: 140, y: 240, label: "TGT" },
      { id: "tk", typeId: "C-INPUT", x: 140, y: 320, label: "TAKEN" },
      { id: "n", typeId: "C-LED", x: 560, y: 210, label: "NEXT" },
    ];
    const bp = branchPcTextbookPlan(bIo)!;
    const bComps = [...bIo, { id: "mx", typeId: "C-MUX2", x: 360, y: 200, label: "npc" }];
    const bWires = bp.wires.map((pts, i) => ({ id: `w${i}`, points: pts.flatMap((p) => [p.x, p.y]) }));
    expect(checkMission(missionById("sf.branch-pc", "sf.mem-bit")!, bComps as never[], bWires as never[]).ok).toBe(true);

    const rIo = [
      { id: "d", typeId: "C-INPUT", x: 80, y: 120, label: "D" },
      { id: "sel", typeId: "C-INPUT", x: 80, y: 200, label: "SEL" },
      { id: "we", typeId: "C-INPUT", x: 80, y: 280, label: "WE" },
      { id: "clk", typeId: "C-INPUT", x: 80, y: 400, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 1020, y: 190, label: "Q" },
    ];
    const rp = regfile2TextbookPlan(rIo)!;
    const rComps = [
      ...rIo,
      ...rp.places.map((p, i) => ({ id: `p${i}`, ...p })),
    ];
    const rWires = rp.wires.map((pts, i) => ({ id: `w${i}`, points: pts.flatMap((p) => [p.x, p.y]) }));
    const r = checkMission(missionById("sf.regfile2", "sf.tag-hit")!, rComps as never[], rWires as never[]);
    expect(r.ok, r.message).toBe(true);

    const ev = stageClearEvent([...prior, "sf.tag-hit", "sf.cache-hit", "sf.ready-valid"], [...prior, "sf.tag-hit", "sf.cache-hit", "sf.ready-valid", "sf.handshake"])!;
    expect(ev.cleared.id).toBe("structure");
    expect(ev.next?.id).toBe("rv32i_build");
  });

  it("UI", () => {
    expect(appSrcAll).toMatch(/Fill single-cycle map · submit/);
    expect(appSrcAll).toMatch(/Assemble Next-PC mux/);
    expect(appSrcAll).toMatch(/Assemble two-slot regfile/);
    expect(appSrcAll).toMatch(/Fill ready\/valid notes · submit/);
    expect(appSrcAll).toMatch(/branchPcTextbookPlan/);
    expect(appSrcAll).toMatch(/regfile2TextbookPlan/);
  });
});
