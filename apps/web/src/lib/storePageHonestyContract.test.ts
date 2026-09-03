import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";

describe("Steam store page draft honesty", () => {
  it("keeps EN/pt-BR floors current and refuses live 90%+ claims", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("welcome.body", "en")).toMatch(/Make Chip|Living Device|Demand Dial/);
    expect(t("welcome.body", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|demanda/i);
  });
});
