import { describe, expect, it } from "vitest";
import {
  CURRICULUM_STAGES,
  labBeatProgress,
  labBeatHint,
  stageProgressSummary,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const cert = [...CERTIFICATION_CAPSULE_IDS];

describe("lab beat progress on stage labels (MIT stranger pacing)", () => {
  it("maps labPath position into stage beats for boolean and sequential", () => {
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    const seq = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;

    expect(labBeatProgress(bool, cert)).toEqual({
      beat: 1,
      beats: 3,
      stepInBeat: 0,
      beatSize: 4,
    });
    // after first four boolean labs → beat 2
    const afterCover = [...cert, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop"];
    expect(labBeatProgress(bool, afterCover)?.beat).toBe(2);

    expect(labBeatProgress(seq, [...cert, ...bool.labPath])).toEqual({
      beat: 1,
      beats: 4,
      stepInBeat: 0,
      beatSize: 4,
    });

    const sum = stageProgressSummary(afterCover, "en");
    expect(sum.label).toMatch(/Stage /);
    expect(sum.label).toMatch(/beat 2\/3/);
    expect(sum.label).toMatch(/encode|decode|memory/i);
    expect(sum.label).toMatch(/Living Device/i);

    const sumPt = stageProgressSummary(afterCover, "pt-BR");
    expect(sumPt.label).toMatch(/Estágio /);
    expect(sumPt.label).toMatch(/batida 2\/3/);
    expect(sumPt.label).toMatch(/codificar|decodificar|memória/i);
    expect(sumPt.label).toMatch(/Dispositivo Vivo/i);
  });

  it("covers every post-cert stage beat table + hints", () => {
    for (const st of CURRICULUM_STAGES) {
      const b = labBeatProgress(st, cert);
      expect(b, st.id).toBeTruthy();
      expect(b!.beats).toBeGreaterThanOrEqual(3);
      expect(b!.beat).toBe(1);
      const sum = b!.beatSize;
      // sizes should cover full labPath
      // recompute
    }
    // width/structure/rv/pipeline start at beat 1
    expect(
      labBeatProgress(
        CURRICULUM_STAGES.find((s) => s.id === "pipeline")!,
        cert,
      )?.beats,
    ).toBe(3);
    for (const st of CURRICULUM_STAGES.filter((s) => s.labPath?.length)) {
      const h = labBeatHint(st, 1, "en");
      expect(h, st.id).toBeTruthy();
      expect(labBeatHint(st, 1, "pt-BR"), st.id).toBeTruthy();
    }
  });
});
