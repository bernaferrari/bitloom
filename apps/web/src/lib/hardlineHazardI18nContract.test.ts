import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.aiDisabledHardline",
  "status.cycleDifficultyTip",
  "status.assist.hardlineLiving",
  "settings.cleanMode",
  "home.feat2b",
  "coach.rvTitle",
  "coach.rvBody",
  "coach.pipeline",
  "coach.forwarding",
  "core.help",
  "core.runTip",
] as const;

describe("hardline/hazard/screenshot chrome localized in pt-BR", () => {
  it("uses rígido / captura / encaminhamento / pausas on stranger coach surfaces", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bhardline\b/i);
      expect(pt, k).not.toMatch(/\bscreenshot\b/i);
      expect(pt, k).not.toMatch(/\bForwarding\b/);
      expect(pt, k).not.toMatch(/\bstalls\b/i);
    }
    expect(t("status.aiDisabledHardline", "pt-BR")).toMatch(/[Rr]ígido/);
    expect(t("coach.forwarding", "pt-BR")).toMatch(/Encaminhamento/i);
    expect(t("settings.cleanMode", "pt-BR")).toMatch(/captura/i);
    expect(t("coach.pipeline", "pt-BR")).toMatch(/pausas|bolha/i);
    expect(t("status.aiDisabledHardline", "en")).toMatch(/Hardline/i);
  });
});
