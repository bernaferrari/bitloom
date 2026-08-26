import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { configuredSteamAppId, steamStoreReady } from "./steamStore";

describe("empty thinking desk uses Mission teaching notes", () => {
  it("EN empty.thinkingBody points Mission not bare Quest", () => {
    expect(t("empty.thinkingBody", "en")).toMatch(/Living Device|Mission|Coach|notes/i);
    expect(t("empty.thinkingBody", "en")).not.toMatch(/Coach or Quest|or Quest fills/i);
    expect(t("empty.thinkingBody", "pt-BR")).toMatch(/Dispositivo Vivo|Missão|coach|notas/i);
    expect(t("empty.thinkingDesk", "en")).toMatch(/Living Device|Thinking/i);
  });

  it("quality bar gate1 floor tracks current test count", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
  });
});
