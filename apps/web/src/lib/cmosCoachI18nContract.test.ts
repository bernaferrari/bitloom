import { describe, expect, it } from "vitest";
import { buildCmosSnap } from "./cmosCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("cmos coach i18n", () => {
  it("buildCmosSnap pt-BR blurbs and title", () => {
    const en = buildCmosSnap(0, "en");
    const pt = buildCmosSnap(0, "pt-BR");
    expect(en.title).toMatch(/levels/i);
    expect(pt.title).toMatch(/níveis|niveis/i);
    expect(pt.blurb.toLowerCase()).toMatch(/baixo|pull-up|vdd/);
    const inv = buildCmosSnap(0.5, "pt-BR");
    expect(inv.blurb.toLowerCase()).toMatch(/proibida|moles|vil/);
    const hi = buildCmosSnap(1, "pt-BR");
    expect(hi.blurb.toLowerCase()).toMatch(/alto|pull-down|gnd/);
  });

  it("dock passes locale into buildCmosSnap and localizes title", () => {
    expect(dock).toMatch(/buildCmosSnap\([^\n]*localeId\(\)/);
    expect(dock).toMatch(/faceLiving\(cmosSnap\(\)!\.title|cmosSnap\(\)!\.title/);
    // title goes through faceLiving in JSX or status faces blurb path
    expect(dock).toMatch(/status\(buildCmosSnap/);
    expect(dock).not.toMatch(/\|\| "CMOS inv"/);
  });
});
