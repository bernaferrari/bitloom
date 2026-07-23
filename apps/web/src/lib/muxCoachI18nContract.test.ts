import { describe, expect, it } from "vitest";
import { buildMuxSnap } from "./muxCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("mux coach i18n", () => {
  it("pt-BR and EN teach select-as-control on Living Device", () => {
    const a = buildMuxSnap(1, 0, 0, "pt-BR");
    expect(a.title).toMatch(/Mux|2:1/i);
    expect(a.blurb.toLowerCase()).toMatch(/select|caminho/);
    expect(a.blurb).toMatch(/Dispositivo Vivo/i);
    expect(a.y).toBe(1);
    const b = buildMuxSnap(1, 0, 1, "pt-BR");
    expect(b.y).toBe(0);
    expect(b.blurb.toLowerCase()).toMatch(/caminho|select/);
    const en = buildMuxSnap(0, 1, 0, "en");
    expect(en.formula).toMatch(/S \? B : A|control/i);
    expect(en.blurb).toMatch(/Living Device/i);
    expect(en.blurb).toMatch(/select|path/i);
    expect(en.title).toMatch(/select steers/i);
  });

  it("dock passes locale into mux builder", () => {
    expect(dock).toContain("buildMuxSnap(muxA(), muxB(), muxS(), localeId())");
  });
});
