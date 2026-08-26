import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Steam store page draft honesty", () => {
  it("keeps EN/pt-BR floors current and refuses live 90%+ claims", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("welcome.body", "en")).toMatch(/Make Chip|Living Device|Demand Dial/);
    expect(t("welcome.body", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|demanda/i);
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /Not MIT-affiliated|Not MIT|not MIT/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "softlock")!.a).toMatch(
      /trava\/softlock|Travas|softlock/i,
    );
  });
});
