import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "coach.demoRise",
  "coach.demoShift",
  "coach.nextDemo",
  "coach.nextHazard",
  "coach.pipeline",
  "coach.pipeTitle",
  "coach.pipeBody",
  "core.modePipe5",
  "core.ranNoExpect",
  "core.runTip",
  "coach.structBody",
  "width.tipBlurb",
] as const;

describe("demo/hazard/blueprint leftovers localized in pt-BR", () => {
  it("uses exemplo / risco / esboços instead of bare EN demo/hazard/Blueprints", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bDemo\b/);
      expect(pt, k).not.toMatch(/\bdemo\b/);
      expect(pt, k).not.toMatch(/\bhazard\b/i);
      expect(pt, k).not.toMatch(/\bBlueprints\b/);
      expect(pt, k).not.toMatch(/cargo-cult/i);
      expect(pt, k).not.toMatch(/bit-slice/i);
    }
    expect(t("coach.nextHazard", "pt-BR")).toMatch(/risco/i);
    expect(t("coach.nextDemo", "pt-BR")).toMatch(/exemplo/i);
    expect(t("core.modePipe5", "pt-BR")).toMatch(/riscos/i);
    expect(t("coach.structBody", "pt-BR")).toMatch(/Esboços|esboços/i);
    expect(t("coach.nextDemo", "en")).toMatch(/demo/i);
  });
});
