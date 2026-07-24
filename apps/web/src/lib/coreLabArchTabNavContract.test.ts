import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.coreRunFailed",
  "status.coreLabExpectFailed",
  "status.coreLabRunFailed",
  "coach.rv32iSum",
  "status.coreLabHint",
  "status.runCoreLabSum",
] as const;

describe("Core lab navigation names Arch tab for strangers", () => {
  it("EN points Arch tab → Core lab with Living Device honesty", () => {
    for (const k of KEYS) {
      const en = t(k, "en");
      expect(en, k).toMatch(/Living Device/i);
      expect(en, k).toMatch(/Arch tab|Core lab/i);
      expect(en, k).not.toMatch(/Arch Core lab/);
      expect(en, k).not.toMatch(/open Arch →(?! Core)/); // allow Arch tab →
    }
    expect(t("coach.rv32iSum", "en")).toMatch(/Arch tab → Core lab/i);
    expect(t("status.coreRunFailed", "en")).toMatch(/Arch tab → Core lab/i);
    expect(t("status.coreLabHint", "en")).toMatch(/Arch tab/i);
  });

  it("pt-BR keeps aba Arq → Lab central", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).toMatch(/Dispositivo Vivo/i);
      expect(pt, k).toMatch(/Arq|Lab central/i);
      expect(pt, k).not.toMatch(/\bArch\b/);
      expect(pt, k).not.toMatch(/\bCore lab\b/);
    }
  });
});
