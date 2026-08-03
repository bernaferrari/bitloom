
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
import { checkMission, missionById } from "./missions";
import {
  ALU_W4_SOLUTION,
  ADD_W4_SOLUTION,
  ALU_W8_SOLUTION,
  needsWidthCodeFix,
  widthCodeBodyOk,
  regW4TextbookPlan,
} from "./firstHour";
import { stageClearEvent } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


function pinAt(src: string, cx: number, cy: number, id: string) {
  const box = layoutCodeBlock(parseCodeBlock(src));
  const p = box.pins.find((x) => x.id === id || (x as { name?: string }).name === id)!;
  return { x: cx + p.offset.x, y: cy + p.offset.y };
}

describe("stage-3 width stranger coaches", () => {
  it("alu-w4 CODE solution clears", () => {
    expect(widthCodeBodyOk("sf.alu-w4", "y0 = a0")).toBe(false);
    expect(widthCodeBodyOk("sf.alu-w4", ALU_W4_SOLUTION)).toBe(true);
    expect(needsWidthCodeFix("sf.alu-w4", [{ typeId: "C-CODE", code: "y0=a0" }])).toBe(true);
    const m = missionById("sf.alu-w4")!;
    const cx = 320, cy = 200;
    const src = ALU_W4_SOLUTION;
    const comps = [
      ...["A0","A1","A2","A3","B0","B1","B2","B3","OP"].map((lab, i) => ({
        id: lab.toLowerCase(), typeId: "C-INPUT", x: 80, y: 100 + i * 44, label: lab,
      })),
      { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "ALU4", code: src },
      ...["Y0","Y1","Y2","Y3"].map((lab, i) => ({
        id: lab.toLowerCase(), typeId: "C-OUTPUT", x: 560, y: 180 + i * 48, label: lab,
      })),
    ];
    const inIds = ["a0","a1","a2","a3","b0","b1","b2","b3","op"];
    const wires = [
      ...inIds.map((id, i) => ({ id: `i${i}`, points: [{ x: 108, y: 114 + i * 44 }, pinAt(src, cx, cy, id)] })),
      ...["y0","y1","y2","y3"].map((id, i) => ({ id: `o${i}`, points: [pinAt(src, cx, cy, id), { x: 560, y: 194 + i * 48 }] })),
    ];
    const r = checkMission(m, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
  });

  it("add-w4 alu-w8 body ok; reg plan dense; stage clears", () => {
    expect(widthCodeBodyOk("sf.add-w4", ADD_W4_SOLUTION)).toBe(true);
    expect(widthCodeBodyOk("sf.alu-w8", ALU_W8_SOLUTION)).toBe(true);
    const io = [
      { id: "d", typeId: "C-INPUT", x: 60, y: 200, label: "D" },
      { id: "s0", typeId: "C-INPUT", x: 60, y: 280, label: "SEL0" },
      { id: "s1", typeId: "C-INPUT", x: 60, y: 360, label: "SEL1" },
      { id: "we", typeId: "C-INPUT", x: 60, y: 440, label: "WE" },
      { id: "clk", typeId: "C-INPUT", x: 60, y: 540, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 900, y: 300, label: "Q" },
    ];
    const plan = regW4TextbookPlan(io)!;
    expect(plan.places.length).toBeGreaterThan(10);
    expect(plan.wires.length).toBeGreaterThan(30);
    const spine = [
  // width required starts with alu-bit

      ...CERTIFICATION_CAPSULE_IDS,
      "sf.alu-or","sf.or-cover","sf.kmap2","sf.pla-sop","sf.pri-enc","sf.dec24","sf.rom-lut","sf.cmp-gt","sf.fp-order","sf.shift2",
      "sf.counter2","sf.counter4","sf.gray2","sf.ring3","sf.edge-rise", "sf.traffic","sf.mutex-light","sf.seq-10","sf.sr-nor","sf.jk-ff","sf.fsm-toggle","sf.setup-live","sf.setup-hold","sf.two-ff","sf.meta-sync","sf.uart-shift",
      "sf.alu-bit","sf.alu-w4","sf.add2","sf.add-w4","sf.cla-idea","sf.reg-w4",
    ];
    const ev = stageClearEvent(spine, [...spine, "sf.alu-w8"])!;
    expect(ev.cleared.id).toBe("width");
  });

  it("UI", () => {
    expect(appSrcAll).toMatch(/Write 4-bit ALU in CODE/);
    expect(appSrcAll).toMatch(/Write 4-bit ripple in CODE/);
    expect(appSrcAll).toMatch(/Assemble 4-slot regfile/);
    expect(appSrcAll).toMatch(/Write 8-bit ALU in CODE/);
    expect(appSrcAll).toMatch(/widthCodeSolution/);
    expect(appSrcAll).toMatch(/regW4TextbookPlan/);
  });
});
