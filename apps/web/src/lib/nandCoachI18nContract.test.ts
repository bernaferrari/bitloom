import { describe, expect, it } from "vitest";
import { buildNandSnap } from "./nandCoach";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("nand coach i18n", () => {
  it("pt-BR blurbs teach De Morgan identity", () => {
    const both = buildNandSnap(1, 1, "pt-BR");
    expect(both.nand).toBe(0);
    expect(both.match).toBe(true);
    expect(both.blurb.toLowerCase()).toMatch(/ambos|nand 0|tudo-verdadeiro|linha/);
    const one = buildNandSnap(1, 0, "pt-BR");
    expect(one.nand).toBe(1);
    expect(one.blurb.toLowerCase()).toMatch(/de morgan|bolha|or|invert/);
    const en = buildNandSnap(0, 0, "en");
    expect(en.blurb).toMatch(/At least one 0|De Morgan/i);
  });

  it("dock passes locale and localizes DM chips", () => {
    expect(dock).toContain("buildNandSnap(nandA(), nandB(), localeId())");
    expect(dock).toContain('t("coach.nand.dmOk", localeId())');
    expect(dock).toContain('t("coach.nand.mismatch", localeId())');
    expect(t("coach.nand.dmOk", "pt-BR")).toMatch(/DM ok/i);
    expect(t("coach.nand.mismatch", "pt-BR")).toMatch(/divergente|mismatch/i);
  });
});
