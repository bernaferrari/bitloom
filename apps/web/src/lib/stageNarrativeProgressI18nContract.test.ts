import { describe, expect, it } from "vitest";
import { stageProgressSummary, CURRICULUM_STAGES } from "./curriculumStages";
import { stageCopy } from "./stageCopy";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { t } from "./i18n";

describe("stage narrative + progress label i18n", () => {
  it("localizes stage progress labels and wires narrative through stageCopy", () => {
    const done = [...CERTIFICATION_CAPSULE_IDS];
    const en = stageProgressSummary(done, "en");
    const pt = stageProgressSummary(done, "pt-BR");
    expect(en.label).toMatch(/^Stage /);
    expect(pt.label).toMatch(/^Estágio /);
    expect(pt.label).not.toMatch(/Boolean craft/);
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(stageCopy("boolean", "pt-BR", bool).title).toMatch(/oficina|boolean/i);
    expect(stageCopy("boolean", "pt-BR", bool).narrative.length).toBeGreaterThan(20);
    expect(t("coach.cache.last", "pt-BR")).toMatch(/últ|ult|last/i);
  });
});
