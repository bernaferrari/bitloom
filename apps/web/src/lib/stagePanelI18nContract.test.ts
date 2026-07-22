
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CURRICULUM_STAGES } from "./curriculumStages";
import { stageCopy, stageCopyCoverageIds } from "./stageCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/MissionDock.tsx"), "utf8");
const cmos = readFileSync(join(here, "../editor/CmosForgePanel.tsx"), "utf8");
const rail = readFileSync(join(here, "../editor/MissionRailHost.tsx"), "utf8");

describe("stage spine + dock/cmos/rail host i18n", () => {
  it("covers curriculum stages and wires secondary chrome", () => {
    const cov = new Set(stageCopyCoverageIds());
    for (const s of CURRICULUM_STAGES) {
      expect(cov.has(s.id), s.id).toBe(true);
      const pt = stageCopy(s.id, "pt-BR", s);
      expect(pt.title.length).toBeGreaterThan(3);
      expect(pt.blurb.length).toBeGreaterThan(10);
      expect(pt.narrative.length).toBeGreaterThan(20);
    }
    expect(app).toMatch(/stageCopy\(/);
    expect(dock).toMatch(/dock\.missionCleared|dock\.reviewCircuit/);
    expect(cmos).toMatch(/cmos\.implDepth|cmos\.samePartDetail/);
    expect(rail).toMatch(/rail\.startFirstLight|railHost\.archWorkbench/);
    expect(t("dock.missionCleared", "pt-BR")).toMatch(/Missão|concluída/);
  });
});
