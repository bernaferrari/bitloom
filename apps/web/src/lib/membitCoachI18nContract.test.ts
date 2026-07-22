import { describe, expect, it } from "vitest";
import { buildMembitSnap } from "./membitCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("membit coach i18n", () => {
  it("pt-BR blurbs teach load vs hold", () => {
    const load = buildMembitSnap({ we: 1, din: 1, q: 0, locale: "pt-BR" });
    expect(load.title).toMatch(/write-enable|Bit|WE/i);
    expect(load.blurb.toLowerCase()).toMatch(/we=1|carrega|din|overwrite|load/);
    const hold = buildMembitSnap({ we: 0, din: 1, q: 1, locale: "pt-BR" });
    expect(hold.blurb.toLowerCase()).toMatch(/we=0|segura|hold|recircul/);
    const en = buildMembitSnap({ we: 1, din: 0, q: 1, locale: "en" });
    expect(en.blurb).toMatch(/loads Din|overwrite/i);
  });

  it("dock passes locale into membit builder", () => {
    expect(dock).toMatch(/buildMembitSnap\(\{[\s\S]*?locale:\s*localeId\(\)/);
  });
});
