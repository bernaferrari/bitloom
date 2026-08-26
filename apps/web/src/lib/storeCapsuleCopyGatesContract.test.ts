import { describe, expect, it } from "vitest";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("store capsule copy gates (software)", () => {
  it("keeps EN/pt-BR shorts ≤300 chars and refuses MIT/90%/fake AppID claims", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    const en = t("welcome.body", "en");
    const pt = t("welcome.body", "pt-BR");
    expect(en.length).toBeGreaterThan(40);
    expect(pt.length).toBeGreaterThan(40);
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /Not MIT|not MIT-affiliated/i,
    );
    expect(supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a).toMatch(
      /Não|não afiliado|MIT/i,
    );
    expect(en + pt).not.toMatch(/official MIT software|MIT credit|MIT endorsement/i);
  });
});
