import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const i18n = readFileSync(join(here, "i18n.ts"), "utf8");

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
    const enStart = i18n.indexOf("const en:");
    const ptStart = i18n.indexOf("const ptBR");
    const catStart = i18n.indexOf("const catalogs");
    const en = i18n.slice(enStart, ptStart);
    const pt = i18n.slice(ptStart, catStart);
    for (const key of HOME_KEYS) {
      expect(en).toMatch(new RegExp(`"${key}":`));
      expect(pt).toMatch(new RegExp(`"${key}":`));
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
      expect(t(key, "pt-BR").length).toBeGreaterThan(2);
    }
  });
});
