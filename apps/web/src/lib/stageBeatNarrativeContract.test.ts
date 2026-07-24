import { describe, expect, it } from "vitest";
import { stageCopy } from "./stageCopy";
import { CURRICULUM_STAGES } from "./curriculumStages";

describe("stage narratives chunk long spines into MIT lab beats", () => {
  it("boolean and sequential tell beat structure strangers can pace", () => {
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    const seq = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;

    const enB = stageCopy("boolean", "en", bool);
    const ptB = stageCopy("boolean", "pt-BR", bool);
    expect(enB.narrative).toMatch(/three beats|3 beats|beats:/i);
    expect(enB.narrative).toMatch(/Living Device/i);
    expect(enB.narrative).toMatch(/priority|ROM|GT|shift2|float/i);
    expect(ptB.narrative).toMatch(/três batidas|3 batidas|batidas:/i);
    expect(ptB.narrative).toMatch(/Dispositivo Vivo/i);

    const enS = stageCopy("sequential", "en", seq);
    const ptS = stageCopy("sequential", "pt-BR", seq);
    expect(enS.narrative).toMatch(/four MIT beats|four beats/i);
    expect(enS.narrative).toMatch(/Living Device/i);
    expect(enS.narrative).toMatch(/counter|Gray|ring|UART|metastab|setup\/hold|Mealy/i);
    expect(enS.narrative).toMatch(/finish a beat|before rushing/i);
    expect(ptS.narrative).toMatch(/quatro batidas/i);
    expect(ptS.narrative).toMatch(/Dispositivo Vivo/i);
    expect(ptS.narrative).toMatch(/UART|metastab|Gray|anel|Mealy/i);

    // still a teaching paragraph, not a raw id dump
    expect(enS.narrative).not.toMatch(/sf\./);
    expect(enB.narrative.length).toBeGreaterThan(120);
    expect(enS.narrative.length).toBeGreaterThan(160);
  });
});
