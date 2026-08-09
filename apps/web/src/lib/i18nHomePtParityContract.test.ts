import { describe, expect, it } from "vitest";
import { messageKeys, t } from "./i18n";

const HOME_KEYS = [
  "home.architecturePaths",
  "home.certification",
  "home.delayedRetrieval",
  "home.examCleared",
  "home.heldOutForm",
  "home.practiceQuiz",
  "home.refresh",
  "home.scaleLadder",
  "home.tryAgain",
] as const;

describe("home chrome pt-BR catalog parity", () => {
  it("localizes home assessment chrome keys", () => {
    const en = new Set(messageKeys("en"));
    const pt = new Set(messageKeys("pt-BR"));
    for (const key of HOME_KEYS) {
      expect(en.has(key)).toBe(true);
      expect(pt.has(key)).toBe(true);
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
      expect(t(key, "pt-BR").length).toBeGreaterThan(2);
    }
  });
});
