import { describe, expect, it } from "vitest";
import { stageProgressSummary, CURRICULUM_STAGES } from "./curriculumStages";
import { stageCopy } from "./stageCopy";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("stage narrative + progress label i18n", () => {
  it("localizes stage progress labels and wires narrative through stageCopy", () => {
    const done = [...CERTIFICATION_CAPSULE_IDS];
    const en = stageProgressSummary(done, "en");
    const pt = stageProgressSummary(done, "pt-BR");
    expect(en.label).toMatch(/^Stage /);
    expect(pt.label).toMatch(/^Estágio /);
    expect(pt.label).not.toMatch(/Boolean craft/);
    // boolean stage title in PT
    const bool = CURRICULUM_STAGES.find((s) => s.id === "boolean")!;
    expect(stageCopy("boolean", "pt-BR", bool).title).toMatch(/oficina|boolean/i);
    expect(stageCopy("boolean", "pt-BR", bool).narrative.length).toBeGreaterThan(20);
    expect(app).toMatch(/data-stage-narrative/);
    expect(app).toMatch(
      /stageCopy\(stageProgressSummary\(completedMissions\(\), localeId\(\)\)\.current!\.id, localeId\(\), stageProgressSummary\(completedMissions\(\), localeId\(\)\)\.current!\)\.narrative/,
    );
    expect(app).not.toMatch(/data-stage-narrative>\s*\{stageProgressSummary\([^)]*\)\.current!\.narrative\}/);
    // cache last access chrome
    expect(t("coach.cache.last", "pt-BR")).toMatch(/últ|ult|last/i);
    expect(dock).toMatch(/coach\.cache\.last/);
    expect(dock).not.toMatch(/>\s*last addr=/);
  });
});
