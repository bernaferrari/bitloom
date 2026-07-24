import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import {
  nextLabPathStep,
  stageClearEvent,
  firstLabPathStep,
  CURRICULUM_STAGES,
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

const seqLab = CURRICULUM_STAGES.find((s) => s.id === "sequential")!.labPath;
const throughTwoFf = [
  ...boolDone,
  ...seqLab.filter((id) => id !== "sf.meta-sync" && id !== "sf.uart-shift"),
];
const throughMeta = [
  ...boolDone,
  ...seqLab.filter((id) => id !== "sf.uart-shift"),
];

function W(id: string, pts: number[]) {
  return { id, points: pts };
}

describe("sf.uart-shift sequential boss", () => {
  it("I/O seed arms REGISTER — no free chain", () => {
    const b = seedSrc.split('kind === "uart-shift"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/SI/);
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-REGISTER/);
    expect(b).not.toMatch(/addWire/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(buildScaffoldHint(missionById("sf.uart-shift")!)).toMatch(/Serial|SI|Q0/i);
    expect(CURRICULUM_STAGES.find((s) => s.id === "sequential")!.bossId).toBe(
      "sf.uart-shift",
    );
    expect(nextLabPathStep(throughTwoFf, "sf.two-ff")).toBe("sf.meta-sync");
    expect(nextLabPathStep(throughMeta, "sf.meta-sync")).toBe("sf.uart-shift");
    expect(
      nextLabPathStep(
        throughTwoFf.filter((id) => id !== "sf.two-ff"),
        "sf.setup-hold",
      ),
    ).toBe("sf.two-ff");
  });

  it("needs 3×REGISTER before wire arm", () => {
    const m = missionById("sf.uart-shift")!;
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" } as never,
        { typeId: "C-REGISTER" } as never,
      ]),
    ).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [
        { typeId: "C-REGISTER" } as never,
        { typeId: "C-REGISTER" } as never,
        { typeId: "C-REGISTER" } as never,
      ]),
    ).toBeNull();
  });

  it("shift chain clears and sequential hands off to width", () => {
    const m = missionById("sf.uart-shift")!;
    const r = checkMission(
      m,
      [
        { id: "si", typeId: "C-INPUT", x: 100, y: 200, label: "SI" },
        { id: "clk", typeId: "C-INPUT", x: 100, y: 320, label: "CLK" },
        { id: "r0", typeId: "C-REGISTER", x: 280, y: 190, label: "r0" },
        { id: "r1", typeId: "C-REGISTER", x: 460, y: 190, label: "r1" },
        { id: "r2", typeId: "C-REGISTER", x: 640, y: 190, label: "r2" },
        { id: "q0", typeId: "C-LED", x: 280, y: 320, label: "Q0" },
        { id: "q1", typeId: "C-LED", x: 460, y: 320, label: "Q1" },
        { id: "q2", typeId: "C-LED", x: 640, y: 320, label: "Q2" },
      ] as never[],
      [
        W("w1", [128, 214, 280, 202]),
        W("w2", [128, 334, 280, 218]),
        W("w3", [128, 334, 460, 218]),
        W("w4", [128, 334, 640, 218]),
        W("w5", [336, 210, 460, 202]),
        W("w6", [516, 210, 640, 202]),
        W("w7", [336, 210, 280, 334]),
        W("w8", [516, 210, 460, 334]),
        W("w9", [696, 210, 640, 334]),
      ] as never[],
    );
    expect(r.ok, r.message).toBe(true);
    const before = throughMeta;
    const after = [...throughMeta, "sf.uart-shift"];
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("sequential");
    expect(ev.next?.id).toBe("width");
    expect(firstLabPathStep(ev.next!)).toBe("sf.alu-bit");
  });
});
