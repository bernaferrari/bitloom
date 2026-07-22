import { describe, expect, it } from "vitest";
import { buildShiftSnap } from "./shiftCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("shift coach i18n", () => {
  it("pt-BR blurbs teach shift as wiring", () => {
    const sh = buildShiftSnap(1, 1, 1, "pt-BR");
    expect(sh.title).toMatch(/shift|Mux|2-bit/i);
    expect(sh.blurb.toLowerCase()).toMatch(/shift|fia|wiring|low|0/);
    expect(sh.y1).toBe(1);
    expect(sh.y0).toBe(0);
    const pass = buildShiftSnap(1, 0, 0, "pt-BR");
    expect(pass.blurb.toLowerCase()).toMatch(/pass|identidade|mux|s=0/);
    const en = buildShiftSnap(0, 1, 1, "en");
    expect(en.blurb).toMatch(/Left shift is wiring/i);
  });

  it("dock passes locale into shift builder", () => {
    expect(dock).toContain("buildShiftSnap(shA1(), shA0(), shS(), localeId())");
  });
});
