import { describe, expect, it } from "vitest";
import { buildDelaySnap } from "./delayCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("delay coach i18n", () => {
  it("buildDelaySnap pt-BR blurbs are Portuguese", () => {
    const en = buildDelaySnap({ a: 1, t: -1, locale: "en" });
    const pt = buildDelaySnap({ a: 1, t: -1, locale: "pt-BR" });
    expect(en.blurb).toMatch(/Steady|Flip/);
    expect(pt.blurb).toMatch(/Estável|Inverta/);
    expect(pt.title).toMatch(/Atraso/);
    const hold = buildDelaySnap({ a: 1, t: 0, locale: "pt-BR" });
    expect(hold.blurb).toMatch(/ainda|Contaminação/);
    const cont = buildDelaySnap({ a: 1, t: 1, locale: "pt-BR" });
    expect(cont.blurb).toMatch(/amostrar|X/);
    const done = buildDelaySnap({ a: 1, t: 3, locale: "pt-BR" });
    expect(done.blurb).toMatch(/estabilizou|Seguro/);
  });

  it("dock passes locale into buildDelaySnap; status faces blurb", () => {
    expect(dock).toMatch(/buildDelaySnap\(\{[^}]*locale:\s*localeId\(\)/);
    expect(dock).toMatch(/status\(buildDelaySnap/);
    expect(dock).toMatch(/props\.onStatus\?\.\(faceLiving\(m\)\)/);
  });

  it("CMOS static blurbs have coachFace PT", () => {
    const en =
      "Vin low → pMOS ON, nMOS OFF → pull-up to VDD. Y driven valid 1.";
    expect(localizeCoachFace(en, "pt-BR")).not.toBe(en);
    expect(localizeCoachFace(en, "pt-BR")).toMatch(/baixo|pull-up|VDD/i);
  });
});
