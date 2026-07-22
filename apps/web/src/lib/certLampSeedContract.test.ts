import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
const canvas = readFileSync(join(here, "../editor/CircuitCanvas.tsx"), "utf8");

function block(kind: string): string {
  const parts = seeds.split(`kind === "${kind}"`);
  if (parts.length < 2) return "";
  return parts[1]!.split("if (kind ===")[0] ?? "";
}

describe("cert lamp seeds + canvas calm chrome", () => {
  it("Gate-1 cert seeds light Living Device lamps (LED/PIXEL)", () => {
    const byId = Object.fromEntries(SIGNAL_FOUNDRY.map((c) => [c.id, c]));
    const missing: string[] = [];
    for (const id of CERTIFICATION_CAPSULE_IDS) {
      const cap = byId[id];
      if (!cap?.seed) continue;
      // voltage/fsm-door share odd seeds in registry — still require lamp on that seed block
      const b = block(cap.seed);
      if (!b) {
        missing.push(`${id}:no-block:${cap.seed}`);
        continue;
      }
      if (!/C-LED|C-PIXEL/.test(b)) missing.push(`${id}:${cap.seed}`);
    }
    expect(missing, missing.join(", ")).toEqual([]);

    for (const kind of [
      "and",
      "mux21",
      "cmp-eq",
      "or",
      "cmos-inv",
      "gate1-boss",
      "fsm-toggle",
      "shift-reg",
      "reg-hold",
      "timing-not",
      "rv32i-core",
    ] as const) {
      expect(block(kind), kind).toMatch(/C-LED/);
    }
    const ha = block("half-add");
    expect(ha).toMatch(/C-LED/);
    expect(ha).toMatch(/Sum/);
    const fa = block("full-add");
    expect(fa).toMatch(/C-LED/);
    expect(fa).toMatch(/Cout/);

    const r = checkMission(
      missionById("sf.and")!,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "b", typeId: "C-INPUT", x: 0, y: 40, label: "B" },
        { id: "g", typeId: "C-AND", x: 80, y: 20, label: "" },
        { id: "y", typeId: "C-LED", x: 160, y: 20, label: "Y" },
      ] as never[],
      [
        { id: "w1", points: [28, 14, 80, 14] },
        { id: "w2", points: [28, 54, 80, 34] },
        { id: "w3", points: [120, 28, 160, 28] },
      ] as never[],
    );
    expect(r.missingOutputs ?? []).toEqual([]);

    expect(canvas).not.toContain("Sim idle");
    expect(canvas).toMatch(/status\.simIdle/);
    expect(canvas).toMatch(/status\.partsWires|canvas\.peers/);
    expect(canvas).toMatch(/canvas\.paletteTitle/);
  });
});
