import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "toast.ioReady",
  "blueprint.emptyTip",
  "spine.nextRunTip",
  "code.tip",
  "mission.blueprintTipBlurb",
  "coach.andBuild",
] as const;

describe("I/O + Missão grammar + netlist tips calm in pt-BR", () => {
  it("uses E/S and na/da Missão without bare I/O or no Missão", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bI\/O\b/);
      expect(pt, k).not.toMatch(/\bno Missão\b/);
      expect(pt, k).not.toMatch(/\bdo Missão\b/);
    }
    expect(t("toast.ioReady", "pt-BR")).toMatch(/E\/S/);
    expect(t("blueprint.emptyTip", "pt-BR")).toMatch(/na Missão|da Missão/i);
    expect(t("code.tip", "pt-BR")).toMatch(/da Missão/i);
    expect(t("toast.ioReady", "en")).toMatch(/I\/O/i);
  });
});
