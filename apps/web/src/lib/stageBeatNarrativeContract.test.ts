import { describe, expect, it } from "vitest";
import { stageCopy } from "./stageCopy";
import { CURRICULUM_STAGES } from "./curriculumStages";

const POST_CERT = [
  "boolean",
  "sequential",
  "width",
  "structure",
  "rv32i_build",
  "pipeline",
] as const;

describe("stage narratives chunk long spines into MIT lab beats", () => {
  it("every post-cert stage tells beat structure strangers can pace", () => {
    for (const id of POST_CERT) {
      const st = CURRICULUM_STAGES.find((s) => s.id === id)!;
      const en = stageCopy(id, "en", st);
      const pt = stageCopy(id, "pt-BR", st);
      expect(en.narrative, id).toMatch(/Living Device/i);
      expect(pt.narrative, id).toMatch(/Dispositivo Vivo/i);
      expect(en.narrative, id).toMatch(/beats?:/i);
      expect(pt.narrative, id).toMatch(/batidas/i);
      expect(en.narrative, id).not.toMatch(/sf\./);
      expect(en.narrative.length, id).toBeGreaterThan(100);
    }

    const enB = stageCopy(
      "boolean",
      "en",
      CURRICULUM_STAGES.find((s) => s.id === "boolean")!,
    );
    expect(enB.narrative).toMatch(/three beats/i);
    expect(enB.narrative).toMatch(/priority|ROM|GT|shift2|float/i);

    const enS = stageCopy(
      "sequential",
      "en",
      CURRICULUM_STAGES.find((s) => s.id === "sequential")!,
    );
    expect(enS.narrative).toMatch(/four MIT beats/i);
    expect(enS.narrative).toMatch(/finish a beat|before rushing/i);

    const enW = stageCopy(
      "width",
      "en",
      CURRICULUM_STAGES.find((s) => s.id === "width")!,
    );
    expect(enW.narrative).toMatch(/CLA|ripple|regfile|8-bit/i);

    const enSt = stageCopy(
      "structure",
      "en",
      CURRICULUM_STAGES.find((s) => s.id === "structure")!,
    );
    expect(enSt.narrative).toMatch(/handshake|tag-hit|ready\/valid|single-cycle/i);

    const enR = stageCopy(
      "rv32i_build",
      "en",
      CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!,
    );
    expect(enR.narrative).toMatch(/x86|Sum 1\.\.3|decode|explain/i);

    const enP = stageCopy(
      "pipeline",
      "en",
      CURRICULUM_STAGES.find((s) => s.id === "pipeline")!,
    );
    expect(enP.narrative).toMatch(/forward|load-use|CPI|stall/i);
  });
});
