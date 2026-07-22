import { describe, expect, it } from "vitest";
import { buildMutexSnap, buildTrafficPhaseSnap } from "./mutexCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("mutex coach i18n", () => {
  it("pt-BR one-hot and traffic phases teach SAFE encoding", () => {
    const one = buildMutexSnap({ g: 1, y: 0, r: 0 }, "pt-BR");
    expect(one.title).toMatch(/mutex|one-hot/i);
    expect(one.blurb.toLowerCase()).toMatch(/safe|g|acesa|hot|one-hot/);
    const multi = buildMutexSnap({ g: 1, y: 1, r: 0 }, "pt-BR");
    expect(multi.blurb.toLowerCase()).toMatch(/multi|verdes|bug|mutex/);
    const zero = buildMutexSnap({ g: 0, y: 0, r: 0 }, "pt-BR");
    expect(zero.blurb.toLowerCase()).toMatch(/zero|ilegal|travado|stuck/);
    const traf = buildTrafficPhaseSnap(0, 0, "pt-BR");
    expect(traf.phaseLabel.toLowerCase()).toMatch(/fase g|g phase/);
    expect(traf.blurb.toLowerCase()).toMatch(/lâmpada|lampada|one-hot|exatamente/);
    const en = buildMutexSnap({ g: 0, y: 1, r: 0 }, "en");
    expect(en.blurb).toMatch(/SAFE=1|only Y/i);
  });

  it("dock passes locale into mutex builders", () => {
    expect(dock).toContain("buildMutexSnap(mutexLamps(), localeId())");
    expect(dock).toContain("buildTrafficPhaseSnap(trafQ1(), trafQ0(), localeId())");
  });
});
