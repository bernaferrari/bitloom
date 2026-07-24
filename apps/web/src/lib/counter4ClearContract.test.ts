
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import {
  CURRICULUM_STAGES,
  firstLabPathStep,
  nextLabPathStep,
  stageClearEvent,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const seedSrc = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

const boolDone = [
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
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

describe("sf.counter4 sequential lab open", () => {
  it("I/O seed arms REGISTER after boolean stage", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(firstLabPathStep(st)).toBe("sf.counter2");
    expect(nextLabPathStep(boolDone, "sf.shift2")).toBe("sf.counter2");
    const b = seedSrc.split('kind === "counter4"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-REGISTER/);
    expect(b).not.toMatch(/addWire/);
    expect(buildScaffoldHint(missionById("sf.counter4")!)).toMatch(/Nibble|counter|regs/i);
  });

  it("4×REGISTER → NOT → XOR place spine", () => {
    const m = missionById("sf.counter4")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    const four = Array.from({ length: 4 }, () => ({ typeId: "C-REGISTER" as const }));
    expect(recommendedPlaceType(m, four as never[])).toBe("C-NOT");
    expect(
      recommendedPlaceType(m, [...four, { typeId: "C-NOT" }] as never[]),
    ).toBe("C-XOR");
  });

  it("ripple geometry clears and unlocks gray2", () => {
    const m = missionById("sf.counter4")!;
    const components = [
      { id: "clk", typeId: "C-INPUT", x: 80, y: 300, label: "CLK" },
      { id: "n0", typeId: "C-NOT", x: 260, y: 100 },
      { id: "r0", typeId: "C-REGISTER", x: 400, y: 100, label: "r0" },
      { id: "q0", typeId: "C-LED", x: 560, y: 106, label: "Q0" },
      { id: "x1", typeId: "C-XOR", x: 260, y: 200 },
      { id: "r1", typeId: "C-REGISTER", x: 400, y: 200, label: "r1" },
      { id: "q1", typeId: "C-LED", x: 560, y: 206, label: "Q1" },
      { id: "a2", typeId: "C-AND", x: 200, y: 300 },
      { id: "x2", typeId: "C-XOR", x: 300, y: 320 },
      { id: "r2", typeId: "C-REGISTER", x: 400, y: 300, label: "r2" },
      { id: "q2", typeId: "C-LED", x: 560, y: 306, label: "Q2" },
      { id: "a3a", typeId: "C-AND", x: 200, y: 420 },
      { id: "a3b", typeId: "C-AND", x: 280, y: 440 },
      { id: "x3", typeId: "C-XOR", x: 340, y: 440 },
      { id: "r3", typeId: "C-REGISTER", x: 400, y: 420, label: "r3" },
      { id: "q3", typeId: "C-LED", x: 560, y: 426, label: "Q3" },
    ] as never[];
    const wires = [
      W("c0", [108, 314, 400, 128]),
      W("c1", [108, 314, 400, 228]),
      W("c2", [108, 314, 400, 328]),
      W("c3", [108, 314, 400, 448]),
      W("d0", [300, 114, 400, 112]),
      W("f0", [456, 120, 260, 114]),
      W("o0", [456, 120, 560, 120]),
      W("d1a", [456, 120, 260, 212]),
      W("d1b", [456, 220, 260, 228]),
      W("d1o", [308, 220, 400, 212]),
      W("o1", [456, 220, 560, 220]),
      W("e2a", [456, 120, 200, 312]),
      W("e2b", [456, 220, 200, 328]),
      W("e2c", [248, 320, 300, 332]),
      W("e2d", [456, 320, 300, 348]),
      W("d2", [348, 340, 400, 312]),
      W("o2", [456, 320, 560, 320]),
      W("e3a", [456, 320, 200, 432]),
      W("e3b", [456, 220, 200, 448]),
      W("e3c", [248, 440, 280, 452]),
      W("e3d", [456, 120, 280, 468]),
      W("e3e", [328, 460, 340, 452]),
      W("e3f", [456, 440, 340, 468]),
      W("d3", [388, 460, 400, 432]),
      W("o3", [456, 440, 560, 440]),
    ] as never[];
    const r = checkMission(m, components, wires);
    expect(r.ok, r.message).toBe(true);
    expect(nextLabPathStep([...boolDone, "sf.counter4"], "sf.counter4")).toBe("sf.gray2");
  });
});
