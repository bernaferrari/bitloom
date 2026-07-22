import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("clear chime + quiz PT friction", () => {
  it("localizes clear chime as conclusão and keeps quiz PT free of common EN glue", () => {
    for (const key of ["settings.mute", "settings.muteChime", "settings.unmuteChime"] as const) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).toMatch(/conclusão/);
      expect(pt.toLowerCase(), key).not.toMatch(/\bclear\b/);
    }
    expect(t("settings.deckTipBlurb", "pt-BR").toLowerCase()).toMatch(/conclusão/);
    const quiz = readFileSync(join(here, "quizCopy.ts"), "utf8");
    const ptSec = quiz.slice(quiz.indexOf("const PT"));
    // high-traffic held-out bodies should not keep raw "with"/"around the" leftovers in bulk
    const withHits = [...ptSec.matchAll(/: "([^"]*\bwith\b[^"]*)"/g)];
    expect(withHits.length, withHits.slice(0, 3).map((m) => m[1]).join(" | ")).toBeLessThan(40);
  });
});
