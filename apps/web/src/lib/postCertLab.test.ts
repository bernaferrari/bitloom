import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import {
  CERTIFICATION_CAPSULE_IDS,
  needsPathChoice,
  defaultCampaign,
  chooseArchitecturePath,
  loadCampaign,
  saveCampaign,
} from "./campaignPaths";
import { firstLabPathStep, CURRICULUM_STAGES } from "./curriculumStages";

function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

describe("post-cert boolean lab", () => {
  it("boolean stage first lab is alu-or", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(firstLabPathStep(st)).toBe("sf.alu-or");
  });

  it("alu-or seed geometry scores", () => {
    const m = missionById("sf.alu-or")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "op", typeId: "C-INPUT", x: 100, y: 320, label: "OP" },
      { id: "x", typeId: "C-XOR", x: 280, y: 140, label: "" },
      { id: "o", typeId: "C-OR", x: 280, y: 240, label: "" },
      { id: "m", typeId: "C-MUX2", x: 460, y: 180, label: "sel" },
      { id: "y", typeId: "C-LED", x: 640, y: 188, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 128, y: 154 },
        { x: 280, y: 152 },
      ]),
      W("w2", [
        { x: 128, y: 234 },
        { x: 280, y: 168 },
      ]),
      W("w3", [
        { x: 128, y: 154 },
        { x: 280, y: 252 },
      ]),
      W("w4", [
        { x: 128, y: 234 },
        { x: 280, y: 268 },
      ]),
      W("w5", [
        { x: 328, y: 160 },
        { x: 460, y: 190 },
      ]),
      W("w6", [
        { x: 328, y: 260 },
        { x: 460, y: 202 },
      ]),
      W("w7", [
        { x: 128, y: 334 },
        { x: 460, y: 214 },
      ]),
      W("w8", [
        { x: 512, y: 202 },
        { x: 640, y: 202 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("path choice after cert unlocks lab entry", () => {
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    saveCampaign({
      ...defaultCampaign(),
      completed,
      certificationComplete: true,
    });
    expect(needsPathChoice(loadCampaign())).toBe(true);
    chooseArchitecturePath("riscv", "standard");
    expect(needsPathChoice(loadCampaign())).toBe(false);
    expect(loadCampaign().pathId).toBe("riscv");
  });
});
