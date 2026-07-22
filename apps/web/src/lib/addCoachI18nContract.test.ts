import { describe, expect, it } from "vitest";
import { buildAddSnap } from "./addCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("add coach i18n", () => {
  it("pt-BR modes teach half/full/compare", () => {
    const half = buildAddSnap({ mode: "half", a: 1, b: 1, locale: "pt-BR" });
    expect(half.title).toMatch(/Meio|Half|somador/i);
    expect(half.blurb.toLowerCase()).toMatch(/carry|soma|posição|posicao/);
    const full = buildAddSnap({ mode: "full", a: 1, b: 1, cin: 1, locale: "pt-BR" });
    expect(full.title).toMatch(/completo|Full/i);
    expect(full.blurb.toLowerCase()).toMatch(/cout|ripple|1s/);
    const eq = buildAddSnap({ mode: "eq", a: 1, b: 1, locale: "pt-BR" });
    expect(eq.blurb.toLowerCase()).toMatch(/iguais|xor|eq/);
    const gt = buildAddSnap({ mode: "gt", a: 1, b: 0, locale: "pt-BR" });
    expect(gt.blurb.toLowerCase()).toMatch(/maior|a é 1|a e 1/i);
    const en = buildAddSnap({ mode: "half", a: 0, b: 0, locale: "en" });
    expect(en.blurb).toMatch(/Zero ones|quiet/i);
  });

  it("dock passes locale into add builder", () => {
    expect(dock).toMatch(/buildAddSnap\(\{[\s\S]*?locale:\s*localeId\(\)/);
  });
});
