import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("fail vector tips teach MIT backward trace", () => {
  it("EN+pt-BR coach tips name Why + Living Device lamps", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      const tip = t("coach.failVectorTip", loc);
      expect(tip).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(tip).toMatch(/Why|Por quê/i);
      expect(tip.toLowerCase()).toMatch(/trace|driver|trás|corrija|fix|re-test|re-teste/);
      expect(t("fail.rebuild", loc)).toMatch(/Why|Por quê/i);
      expect(t("fail.bridgeCollapses", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
    }
    expect(t("coach.failVectorTip", "en")).not.toBe(t("coach.failVectorTip", "pt-BR"));
  });
});
