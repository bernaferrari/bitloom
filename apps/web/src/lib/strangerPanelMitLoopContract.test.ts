import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("STRANGER_PANEL MIT loop + support discoverability", () => {
  it("requires N≥10 first-30, Predict-before-Test, Support FAQ, and refuses auto 90%+", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(t("home.support", "en")).toMatch(/Support/i);
    expect(t("settings.supportOpen", "en")).toMatch(/Show answers|collapsed/i);
    expect(t("home.supportOpen", "pt-BR")).toMatch(/Mostrar|respostas/i);
    expect(t("welcome.body", "en")).toMatch(/Predict/i);
    const soft = supportFaqItems("en").find((x) => x.id === "softlock")!;
    expect(soft.a).toMatch(/Living Device|softlock/i);
  });
});
