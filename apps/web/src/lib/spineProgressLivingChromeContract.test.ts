import { describe, expect, it } from "vitest";
import { spineProgressLine } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("spine progress line anchors Living Device", () => {
  it("Gate-1 and stage progress strings name the board EN+pt-BR", () => {
    const certN = CERTIFICATION_CAPSULE_IDS.length;
    const preEn = spineProgressLine([], 3, certN, { locale: "en" });
    const prePt = spineProgressLine([], 3, certN, { locale: "pt-BR" });
    expect(preEn).toMatch(/finish Gate-1/);
    expect(preEn).toMatch(/Living Device/i);
    expect(prePt).toMatch(/termine Gate-1/);
    expect(prePt).toMatch(/Dispositivo Vivo/i);

    const postEn = spineProgressLine([...CERTIFICATION_CAPSULE_IDS], certN, certN, {
      certificationComplete: true,
      locale: "en",
    });
    const postPt = spineProgressLine([...CERTIFICATION_CAPSULE_IDS], certN, certN, {
      certificationComplete: true,
      locale: "pt-BR",
    });
    expect(postEn).toMatch(/Stage /);
    expect(postEn).toMatch(/Living Device/i);
    expect(postPt).toMatch(/Estágio/);
    expect(postPt).toMatch(/Dispositivo Vivo/i);
    expect(postPt).toMatch(/obrigatórios/);
  });
});
