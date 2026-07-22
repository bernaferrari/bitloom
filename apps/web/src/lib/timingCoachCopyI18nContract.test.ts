import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeEdgeTiming } from "./foundryFloor";
import { localizeTimingCoach } from "./timingCoachCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("timing coach copy i18n", () => {
  it("localizes empty-wave coach for pt-BR", () => {
    const raw = analyzeEdgeTiming([]);
    const pt = localizeTimingCoach(raw, "pt-BR");
    expect(pt.blurb).not.toEqual(raw.blurb);
    expect(pt.blurb).toMatch(/borda|setup|hold/i);
    expect(pt.chips[0]?.label).toMatch(/precisa|bordas|need/i);
    expect(localizeTimingCoach(raw, "en").blurb).toBe(raw.blurb);
  });

  it("app memo localizes timing coach and surfaces blurb/chips", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/localizeTimingCoach\(analyzeEdgeTiming/);
    expect(app).toMatch(/data-timing-blurb/);
    expect(app).toMatch(/data-timing-chips/);
    expect(app).toMatch(/timingCoachSnap\(\)!\.blurb/);
    expect(app).toMatch(/status\.edgeStepBtn/);
  });
});
