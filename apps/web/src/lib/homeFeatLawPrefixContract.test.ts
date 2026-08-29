import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

describe("home endgame/demand tips + computer_org predict handoff", () => {
  it("Law:/Lei: on Board Foundry and Demand Dial teasers; org handoff offers branch-predict", () => {
    for (const key of [
      "home.boardFoundryTeaserBlurb",
      "home.feat1b",
      "coach.dockTestSupport",
    ] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("home.boardFoundryTeaserBlurb", "en")).toMatch(/optional|not.*mandatory|FPGA/i);
    expect(t("home.feat1b", "en")).toMatch(/Demand Dial|not XP/i);
    expect(t("home.feat1b", "pt-BR")).toMatch(/demanda|XP|Dispositivo Vivo/i);
    expect(t("coach.dockTestSupport", "en")).toMatch(/Test structure|Support FAQ/i);

    const org = livingLabsForWeakDomains(["computer_org"], 6).map((l) => l.missionId);
    expect(org.some((id) => id.includes("datapath") || id.includes("branch"))).toBe(true);
    expect(org).toEqual(
      expect.arrayContaining([expect.stringMatching(/branch-predict|branch-pc|datapath/)]),
    );
    // specialty predict available in org rebuild list when limit allows
    expect(org.join(" ")).toMatch(/branch-predict|branch-pc/);
  });
});
