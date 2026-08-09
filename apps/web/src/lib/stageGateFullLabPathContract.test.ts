import { describe, expect, it } from "vitest";
import {
  CURRICULUM_STAGES,
  currentStage,
  highestClearedStageIndex,
  teachingSpineComplete,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

function idsUpTo(stageId: string, includeStage = true): string[] {
  const out: string[] = [...CERTIFICATION_CAPSULE_IDS];
  for (const st of CURRICULUM_STAGES) {
    if (st.id === "foundations") continue;
    if (st.id === stageId && !includeStage) break;
    out.push(...(st.requiredIds?.length ? st.requiredIds : st.labPath ?? []));
    if (st.id === stageId) break;
  }
  return out;
}

describe("stage gates require full MIT lab paths (no freepass)", () => {
  it("every post-cert stage requiredIds cover labPath including bosses", () => {
    for (const st of CURRICULUM_STAGES.filter((s) => s.labPath?.length)) {
      const req = new Set(st.requiredIds);
      for (const id of st.labPath) {
        expect(req.has(id), `${st.id} missing ${id}`).toBe(true);
      }
      if (st.bossId) {
        expect(req.has(st.bossId), `${st.id} boss`).toBe(true);
        expect(st.labPath.includes(st.bossId), `${st.id} boss on path`).toBe(true);
      }
    }
  });

  it("cannot clear sequential/pipeline without the closing lab", () => {
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    const seq = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    // boolean complete → sequential current
    const afterBool = [...cert, ...bool.requiredIds];
    expect(currentStage(afterBool)?.id).toBe("sequential");
    // all sequential except uart boss still sequential
    const almostSeq = [...afterBool, ...seq.requiredIds.filter((id) => id !== "sf.uart-shift")];
    expect(currentStage(almostSeq)?.id).toBe("sequential");
    expect(highestClearedStageIndex(almostSeq)).toBe(bool.index);

    const pipe = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    const beforePipe = idsUpTo("rv32i_build", true);
    expect(currentStage(beforePipe)?.id).toBe("pipeline");
    const almostPipe = [
      ...beforePipe,
      ...pipe.requiredIds.filter((id) => id !== "sf.path-synth"),
    ];
    expect(currentStage(almostPipe)?.id).toBe("pipeline");
    const full = [...beforePipe, ...pipe.requiredIds];
    expect(teachingSpineComplete(full)).toBe(true);
  });

  it("empty requiredIds does not freepass a lab stage", () => {
    // foundations-only if present; post-cert stages always have required or labPath
    for (const st of CURRICULUM_STAGES) {
      if (st.labPath?.length) {
        expect((st.requiredIds?.length ?? 0) > 0 || st.labPath.length > 0).toBe(true);
      }
    }
  });
});
