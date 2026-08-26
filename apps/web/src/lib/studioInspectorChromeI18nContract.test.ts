import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "layers.active",
  "toast.stageKicker",
  "mission.testLabel",
  "mission.testPass",
  "mission.testBudget",
  "tour.skip",
  "lab.resume",
  "insp.align",
  "insp.position",
  "insp.layer",
  "insp.function",
  "insp.code",
  "chrome.mobileCode",
] as const;

describe("studio inspector/chrome i18n", () => {
  it("localizes Active/Stage/Test/Skip/Resume/inspector section titles", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en.length, key).toBeGreaterThan(0);
      expect(pt.length, key).toBeGreaterThan(0);
      expect(pt, key).not.toBe(en);
    }
    expect(t("mission.testFail", "en").length).toBeGreaterThan(0);
    expect(t("mission.testFail", "pt-BR")).not.toBe(t("mission.testFail", "en"));
  });
});
