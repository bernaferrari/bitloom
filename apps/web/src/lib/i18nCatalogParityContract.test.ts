import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const SAMPLE_KEYS = [
  "home.support",
  "settings.support",
  "welcome.body",
  "welcome.title",
  "stuck.kicker",
  "chrome.undo",
  "toast.stageOpens",
  "mission.testLabel",
  "layers.active",
  "tab.why",
  "home.architecturePaths",
  "home.certification",
  "home.practiceQuiz",
  "home.refresh",
  "track.build",
  "track.run",
  "track.explain",
] as const;

describe("i18n EN/pt-BR catalog parity", () => {
  it("keeps en and pt-BR catalog key sets aligned", () => {
    for (const key of SAMPLE_KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en.length, key).toBeGreaterThan(0);
      expect(pt.length, key).toBeGreaterThan(0);
      expect(pt, key).not.toBe(en);
    }
  });
});
