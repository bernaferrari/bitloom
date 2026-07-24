
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, modelBlueprintAnswer, scoreBlueprintAnswer } from "./missions";
import {
  gray2TextbookPlan,
  uartShiftTextbookPlan,
  counter4TextbookPlan,
} from "./firstHour";
import { stageClearEvent } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


const spine = [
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
];

describe("stage-2 sequential stranger coaches", () => {
  it("setup-hold model notes pass", () => {
    const m = missionById("sf.setup-hold")!;
    const ans = modelBlueprintAnswer(m.blueprint!);
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
  });

  it("uart shift plan clears stage", () => {
    const io = [
      { id: "si", typeId: "C-INPUT", x: 100, y: 200, label: "SI" },
      { id: "clk", typeId: "C-INPUT", x: 100, y: 320, label: "CLK" },
      { id: "q0", typeId: "C-LED", x: 280, y: 320, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 460, y: 320, label: "Q1" },
      { id: "q2", typeId: "C-LED", x: 640, y: 320, label: "Q2" },
    ];
    const plan = uartShiftTextbookPlan(io)!;
    const comps = [
      ...io,
      { id: "r0", typeId: "C-REGISTER", x: 280, y: 190, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 460, y: 190, label: "r1" },
      { id: "r2", typeId: "C-REGISTER", x: 640, y: 190, label: "r2" },
    ];
    const wires = plan.wires.map((pts, i) => ({
      id: `w${i}`,
      points: pts.flatMap((p) => [p.x, p.y]),
    }));
    const r = checkMission(missionById("sf.uart-shift")!, comps as never[], wires as never[]);
    expect(r.ok, r.message).toBe(true);
    const ev = stageClearEvent(spine, [...spine, "sf.uart-shift"])!;
    expect(ev.cleared.id).toBe("sequential");
    expect(ev.next?.id).toBe("width");
  });

  it("UI labels", () => {
    expect(appSrcAll).toMatch(/Assemble Gray nibble walk/);
    expect(appSrcAll).toMatch(/Fill setup\/hold notes · submit/);
    expect(appSrcAll).toMatch(/Assemble UART sample shift/);
    expect(appSrcAll).toMatch(/uartShiftTextbookPlan/);
    expect(appSrcAll).toMatch(/gray2TextbookPlan/);
    expect(counter4TextbookPlan).toBeTypeOf("function");
    expect(gray2TextbookPlan).toBeTypeOf("function");
  });
});
