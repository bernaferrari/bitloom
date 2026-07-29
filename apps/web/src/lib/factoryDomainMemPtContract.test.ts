import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { localizeFactoryScore } from "./factoryScoreCopy";
import type { FactoryScore } from "./foundryFloor";

describe("factory + domain.mem pt-BR", () => {
  it("localizes Mem domain and Foundry factory tier", () => {
    expect(t("coach.domain.mem", "pt-BR")).toMatch(/mem[oó]ria|mem/i);
    expect(t("coach.domain.mem", "pt-BR")).not.toBe("Mem");
    expect(t("coach.domain.seq", "pt-BR")).toMatch(/seq/i);
    const score: FactoryScore = {
      total: 80,
      area: 80,
      delay: 80,
      reuse: 80,
      hierarchy: 80,
      clears: 80,
      capacity: 0,
      label: "Foundry",
      blurb: "Modules ship between jobs. Spaghetti is a choice, not a fate.",
    };
    const pt = localizeFactoryScore(score, "pt-BR");
    expect(pt.label.toLowerCase()).toMatch(/fundi|foundry/);
    expect(pt.label).not.toBe("Foundry");
    expect(pt.blurb.toLowerCase()).toMatch(/m[oó]dulo|espaguete|job/);
    const en = localizeFactoryScore(score, "en");
    expect(en.label).toBe("Foundry");
  });
});
