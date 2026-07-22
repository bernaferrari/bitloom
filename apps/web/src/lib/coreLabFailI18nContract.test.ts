import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "core.title",
  "core.failRegs",
  "status.coreLabExpectFailed",
  "status.runCoreLabSum",
  "status.coreLabRunFailed",
  "arch.status",
  "coach.rv32iSum",
  "coach.datapath1",
  "track.run",
  "core.runTip",
  "spine.nextRunTip",
] as const;

describe("Core lab + FAIL labels localized in pt-BR", () => {
  it("uses Lab central / FALHOU instead of bare EN Core lab/FAIL", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bCore lab\b/);
      expect(pt, k).not.toMatch(/\bFAIL\b/);
    }
    expect(t("core.title", "pt-BR")).toMatch(/Lab central/i);
    expect(t("core.failRegs", "pt-BR")).toMatch(/FALHOU/i);
    expect(t("core.title", "en")).toMatch(/Core lab/i);
  });
});
