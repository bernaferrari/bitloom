import { describe, expect, it } from "vitest";
import { buildRippleSnap } from "./rippleCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("ripple coach i18n", () => {
  it("pt-BR blurbs teach carry depth ≈ width", () => {
    const cout = buildRippleSnap(15, 1, "pt-BR");
    expect(cout.title).toMatch(/ripple|4-bit|Soma/i);
    expect(cout.cout).toBe(1);
    expect(cout.blurb.toLowerCase()).toMatch(/carry|cout|profundidade|depth|largura|width/);
    const inside = buildRippleSnap(1, 1, "pt-BR");
    expect(inside.blurb.toLowerCase()).toMatch(/carry|nibble|cadeia|chain|fa|atraso|delay/);
    const en = buildRippleSnap(0, 0, "en");
    expect(en.blurb).toMatch(/Carry died|Ripple|nibble/i);
  });

  it("dock passes locale into ripple builder", () => {
    expect(dock).toContain("buildRippleSnap(ripA(), ripB(), localeId())");
  });
});
