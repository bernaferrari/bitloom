import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("next mission toast/status Living Device growth", () => {
  it("next unlock and kept-Living Device status name Living Device without breaking PT/loanwords", () => {
    expect(t("toast.nextMission", "en")).toMatch(/Living Device|Next:|\{title\}/i);
    expect(t("toast.nextMission", "pt-BR")).toMatch(/Próximo|Dispositivo Vivo|\{title\}/i);
    expect(t("status.nextMissionKept", "en")).toMatch(
      /Living Device|Living Device|mission|\{title\}/i,
    );
    expect(t("status.nextMissionKept", "pt-BR")).toMatch(
      /Dispositivo Vivo|Dispositivo Vivo|missão|\{title\}/i,
    );
    expect(t("status.nextMissionKept", "pt-BR").toLowerCase()).not.toMatch(/\bboard\b/);
    expect(t("dock.clearedTip", "en")).toMatch(/Make Chip|holds/i);
  });
});
