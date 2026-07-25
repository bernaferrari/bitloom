import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "studio.restoreLocalBackup",
  "path.handoffSupport",
  "path.choiceSupport",
  "path.pickerSupport",
  "status.hierarchySupportFaq",
  "mission.readinessSupport",
  "toast.celebrateSupport",
  "home.blank",
  "coach.buildRescueSupport",
  "rail.freePlaySupport",
  "home.loopTipSupport",
  "mission.scaffoldSupport",
  "mission.prereqSupport",
  "banner.offlineSupport",
  "dock.primaryNextSupport",
  "coach.dockSupport",
  "status.seqCoachSupport",
  "home.crashDismiss",
  "status.groupMove",
  "banner.viewerAria",
] as const;

describe("path/studio residual Support chrome leads with Law/Lei", () => {
  it("EN Law: and PT Lei: with Living Device honesty", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("path.choiceSupport", "en")).toMatch(/depth|not a wall/i);
    expect(t("mission.scaffoldSupport", "pt-BR")).toMatch(/esqueleto|Suporte/i);
    expect(t("home.blank", "en")).toMatch(/free play/i);
  });
});
