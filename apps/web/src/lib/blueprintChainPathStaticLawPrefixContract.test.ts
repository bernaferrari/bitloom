import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "toast.pathChoiceBlurb",
  "status.chainDone",
  "status.bluespecNetlist",
  "status.blueprintDeskOffline",
  "status.addClock",
  "path.unlockStage1",
  "mission.staticPass",
  "mission.staticNotYet",
  "home.sharedSpine",
  "status.broughtForward",
] as const;

describe("blueprint/chain/path/static tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for closed-tool dark desk, carry chain, and path depth", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.blueprintDeskOffline", "en")).toMatch(/dark on purpose|offline/i);
    expect(t("status.chainDone", "en")).toMatch(/carry|bit I\/O/i);
    expect(t("toast.pathChoiceBlurb", "en")).toMatch(/Support FAQ|path choice/i);
    expect(t("mission.staticPass", "en")).toMatch(/demand/i);
    expect(t("status.blueprintDeskOffline", "pt-BR")).toMatch(/esqueleto|apagado/i);
    expect(t("path.unlockStage1", "pt-BR")).toMatch(/ofício booleano|FAQ de Suporte/i);
    expect(t("toast.pathChoiceBlurb", "pt-BR")).toMatch(/ofício/i);
  });
});
