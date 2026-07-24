
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { nextLabPathStep, CURRICULUM_STAGES, firstLabPathStep } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const here = dirname(fileURLToPath(import.meta.url));
const seedSrc = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

const seqOpen = [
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
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

describe("sf.gray2 sequential lab clear", () => {
  it("I/O seed arms REGISTER — D0=¬Q1, D1=Q0 story", () => {
    const b = seedSrc.split('kind === "gray2"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-REGISTER/);
    expect(b).not.toMatch(/addWire/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(buildScaffoldHint(missionById("sf.gray2")!)).toMatch(/Gray|one bit|NOT/i);
    expect(CURRICULUM_STAGES.find((s) => s.id === "sequential")!.labPath[2]).toBe("sf.gray2");
    expect(nextLabPathStep(seqOpen, "sf.counter4")).toBe("sf.gray2");
  });

  it("place spine 2×REGISTER → NOT", () => {
    const m = missionById("sf.gray2")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" } as never])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" } as never,
        { typeId: "C-REGISTER" } as never,
      ]),
    ).toBe("C-NOT");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" } as never,
        { typeId: "C-REGISTER" } as never,
        { typeId: "C-NOT" } as never,
      ]),
    ).toBeNull();
  });

  it("Gray geometry clears and unlocks setup-live then setup-hold", () => {
    const m = missionById("sf.gray2")!;
    const r = checkMission(
      m,
      [
        { id: "clk", typeId: "C-INPUT", x: 100, y: 260, label: "CLK" },
        { id: "n", typeId: "C-NOT", x: 300, y: 160 },
        { id: "r0", typeId: "C-REGISTER", x: 460, y: 160, label: "r0" },
        { id: "r1", typeId: "C-REGISTER", x: 460, y: 280, label: "r1" },
        { id: "q0", typeId: "C-LED", x: 660, y: 166, label: "Q0" },
        { id: "q1", typeId: "C-LED", x: 660, y: 286, label: "Q1" },
      ] as never[],
      [
        W("c0", [128, 274, 460, 188]),
        W("c1", [128, 274, 460, 308]),
        W("d0a", [516, 300, 300, 174]),
        W("d0b", [340, 174, 460, 172]),
        W("d1", [516, 180, 460, 292]),
        W("o0", [516, 180, 660, 180]),
        W("o1", [516, 300, 660, 300]),
      ] as never[],
    );
    expect(r.ok, r.message).toBe(true);
    expect(nextLabPathStep([...seqOpen, "sf.gray2"], "sf.gray2")).toBe("sf.ring3");
    expect(nextLabPathStep([...seqOpen, "sf.gray2", "sf.ring3"], "sf.ring3")).toBe("sf.edge-rise");
  });
});
