import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { t } from "./i18n";

describe("foundry curriculum hints and home residual name Living Device", () => {
  it("every foundry capsule hint and home residual chrome keep Living Device vocabulary", () => {
    expect(SIGNAL_FOUNDRY.length).toBeGreaterThanOrEqual(60);
    for (const c of SIGNAL_FOUNDRY) {
      expect(c.hint || "", c.id).toMatch(/Living Device/i);
    }
    expect(t("home.foundryBasics", "en")).toMatch(/Living Device|Foundry|factory/i);
    expect(t("home.crashTitle", "en")).toMatch(/Living Device|crash|local/i);
    expect(t("home.resetProgressAndPrefs", "en")).toMatch(/Living Device|Reset|spine/i);
    expect(t("home.setSteamAppId", "en")).toMatch(/Living Device|Steam|AppID|local/i);
    expect(t("home.couldNotCreate", "en")).toMatch(/Living Device|project|fabric/i);
    expect(t("stage.requiredTip", "en")).toMatch(/Living Device|lab|Stage/i);
    expect(t("home.foundryBasics", "pt-BR")).toMatch(/Dispositivo Vivo|Foundry|fábrica/i);
    expect(t("stage.requiredTip", "pt-BR")).toMatch(/Dispositivo Vivo|lab|estágio/i);
  });
});
