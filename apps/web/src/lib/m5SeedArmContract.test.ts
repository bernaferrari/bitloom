import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

function seedBlock(kind: string): string {
  const parts = seeds.split(`kind === "${kind}"`);
  if (parts.length < 2) return "";
  return parts[1]!.split("if (kind ===")[0] ?? "";
}

function armedType(kind: string): string | null {
  const b = seedBlock(kind);
  const m = b.match(/armPlaceType\?\.\("([^"]+)"\)/);
  return m?.[1] ?? null;
}

function seedFocusesCode(kind: string): boolean {
  const b = seedBlock(kind);
  return /typeId === "C-CODE"|C-CODE/.test(b) && /setSelectedIds|setInspectorTab/.test(b);
}

describe("spine seed arms match place coach", () => {
  const native: { missionId: string; seed: string; arm: string }[] = [
    { missionId: "sf.t-ff", seed: "t-ff", arm: "C-TFF" },
    { missionId: "sf.d-latch", seed: "d-latch", arm: "C-LATCH" },
    { missionId: "sf.jk-ff", seed: "jk-ff", arm: "C-REGISTER" },
    { missionId: "sf.sr-nor", seed: "sr-nor", arm: "C-NOR" },
    { missionId: "sf.demux12", seed: "demux12", arm: "C-DEMUX12" },
    { missionId: "sf.uart-shift", seed: "uart-shift", arm: "C-REGISTER" },
    { missionId: "sf.mux21", seed: "mux21", arm: "C-MUX2" },
    { missionId: "sf.full-add", seed: "full-add", arm: "C-XOR" },
    { missionId: "sf.counter2", seed: "counter2", arm: "C-REGISTER" },
    { missionId: "sf.counter4", seed: "counter4", arm: "C-REGISTER" },
    { missionId: "sf.ring3", seed: "ring3", arm: "C-REGISTER" },
    { missionId: "sf.two-ff", seed: "two-ff", arm: "C-REGISTER" },
    { missionId: "sf.setup-live", seed: "setup-live", arm: "C-REGISTER" },
    { missionId: "sf.branch-pc", seed: "branch-pc", arm: "C-MUX2" },
    { missionId: "sf.forward-mux", seed: "forward-mux", arm: "C-MUX2" },
    { missionId: "sf.wb-mux", seed: "wb-mux", arm: "C-MUX2" },
    { missionId: "sf.ready-valid", seed: "ready-valid", arm: "C-AND" },
    { missionId: "sf.load-use-stall", seed: "load-use-stall", arm: "C-AND" },
    { missionId: "sf.mem-bit", seed: "mem-bit", arm: "C-REGISTER" },
    { missionId: "sf.regfile2", seed: "regfile2", arm: "C-REGISTER" },
    { missionId: "sf.tag-hit", seed: "tag-hit", arm: "C-AND" },
    { missionId: "sf.alu-bit", seed: "alu-bit", arm: "C-XOR" },
    { missionId: "sf.or-cover", seed: "or-cover", arm: "C-OR" },
    { missionId: "sf.alu-or", seed: "alu-or", arm: "C-XOR" },
    { missionId: "sf.sipo2", seed: "sipo", arm: "C-REGISTER" },
    { missionId: "sf.piso2", seed: "piso", arm: "C-REGISTER" },
  ];

  for (const c of native) {
    it(`${c.missionId} seed arms ${c.arm}`, () => {
      expect(seedForMissionId(c.missionId)).toBe(c.seed);
      expect(armedType(c.seed)).toBe(c.arm);
      const m = missionById(c.missionId)!;
      expect(recommendedPlaceType(m, [])).toBe(c.arm);
    });
  }

  it("dec24 keeps NOT-first pedagogy in seed + coach", () => {
    expect(armedType("dec24")).toBe("C-NOT");
    expect(recommendedPlaceType(missionById("sf.dec24")!, [])).toBe("C-NOT");
  });

  it("half-add keeps XOR-first pedagogy", () => {
    expect(armedType("half-add")).toBe("C-XOR");
    expect(recommendedPlaceType(missionById("sf.half-add")!, [])).toBe("C-XOR");
  });

  it("width CODE labs seed stub + focus editor (no free arm)", () => {
    for (const kind of ["alu-w4", "add-w4", "alu-w8"] as const) {
      expect(armedType(kind)).toBeNull();
      expect(seedFocusesCode(kind)).toBe(true);
      expect(seedBlock(kind)).toMatch(/y0 = a0|s0 = a0/);
    }
    // empty board still coaches CODE placement; seeded board already has CODE
    expect(recommendedPlaceType(missionById("sf.alu-w4")!, [])).toBe("C-CODE");
    expect(
      recommendedPlaceType(missionById("sf.alu-w4")!, [{ typeId: "C-CODE" } as never]),
    ).toBeNull();
  });

  it("pla-sop / code-and / add2 are CODE-first desks", () => {
    expect(seedFocusesCode("pla-sop") || armedType("add2") === "C-CODE").toBe(true);
    expect(seedBlock("code-and")).toMatch(/C-CODE/);
    expect(armedType("add2")).toBe("C-CODE");
  });
});
