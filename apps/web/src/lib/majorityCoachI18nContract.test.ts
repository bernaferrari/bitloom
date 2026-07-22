import { describe, expect, it } from "vitest";
import { buildMajSnap } from "./majorityCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("majority coach i18n", () => {
  it("pt-BR blurbs teach PLA SOP majority", () => {
    const zero = buildMajSnap({ a: 0, b: 0, c: 0 }, "pt-BR");
    expect(zero.title).toMatch(/Maioria|Majority|PLA/i);
    expect(zero.blurb.toLowerCase()).toMatch(/zero|silencioso|plano|silent/);
    const one = buildMajSnap({ a: 1, b: 0, c: 0 }, "pt-BR");
    expect(one.blurb.toLowerCase()).toMatch(/um 1|voto|second|produto/);
    const two = buildMajSnap({ a: 1, b: 1, c: 0 }, "pt-BR");
    expect(two.y).toBe(1);
    expect(two.blurb.toLowerCase()).toMatch(/y=1|produtos|ab|or/);
    const en = buildMajSnap({ a: 0, b: 0, c: 0 }, "en");
    expect(en.blurb).toMatch(/All zero|silent plane/i);
  });

  it("dock passes locale into majority builder", () => {
    expect(dock).toContain("buildMajSnap(majIn(), localeId())");
  });
});
