
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spineProgressLine } from "./curriculumStages";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("rail + first-hour chrome i18n", () => {
  it("cert path chip and coach kickers use t(); spine line localizes", () => {
    expect(app).toMatch(/t\("rail\.certPath", localeId\(\)\)/);
    expect(app).toMatch(/t\("rail\.oneCapsule", localeId\(\)\)/);
    expect(app).toMatch(/t\("coach\.firstHour", localeId\(\)\)/);
    expect(app).toMatch(/missionCopy\(activeMission\(\)!/);
    expect(panel).toMatch(/t\("mission\.signalFoundry", localeId\(\)\)/);
    expect(panel).toMatch(/mission\.scaffoldLiving/);
    const en = spineProgressLine([], 0, 17, { locale: "en" });
    const pt = spineProgressLine([], 0, 17, { locale: "pt-BR" });
    expect(en).toMatch(/finish Gate-1/);
    expect(pt).toMatch(/termine Gate-1/);
  });
});
