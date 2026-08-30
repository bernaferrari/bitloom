import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "analytics.title",
  "analytics.heading",
  "analytics.home",
  "analytics.clear",
  "analytics.refresh",
  "analytics.crashes",
  "analytics.placed",
  "analytics.activity",
  "analytics.studioLabel",
  "analytics.sim",
  "analytics.runs",
  "analytics.avgDeltas",
  "analytics.comments",
  "analytics.studioTime",
  "analytics.missionsCleared",
  "analytics.achievements",
  "analytics.empty",
  "analytics.sub",
  "analytics.placeHint",
  "analytics.noActivity",
  "analytics.noCrashes",
  "analytics.crashHint",
] as const;

describe("analytics page chrome anchors Living Device", () => {
  it("KPI labels and empty states name the Living Device EN+pt-BR", () => {
    for (const key of KEYS) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("analytics.title", "pt-BR")).toMatch(/análises|analises|analytics/i);
    expect(t("analytics.title", "pt-BR")).not.toBe("Analytics");
    expect(t("analytics.noCrashes", "pt-BR")).toMatch(/crash|Dispositivo/i);
  });
});
