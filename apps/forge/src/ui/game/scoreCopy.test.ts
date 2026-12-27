import { describe, expect, it } from "vitest";
import { SCORE_COPY_KEYS, scoreText } from "./scoreCopy";
import { ACHIEVEMENTS } from "../../game/achievements";
import type { Locale } from "../../i18n";

const LOCALES: Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];

describe("score and achievement copy", () => {
  it("has every key in all six languages ", () => {
    for (const key of SCORE_COPY_KEYS)
      for (const locale of LOCALES) expect(scoreText(locale, key).length, `${key}/${locale}`).toBeGreaterThan(0);
    expect(scoreText("pt", "tryAgain")).toBe("Tentar de novo");
    for (const locale of ["fr", "hi", "zh-TW", "zh-CN"] as const) expect(scoreText(locale, "tryAgain")).not.toBe(scoreText("en", "tryAgain"));
    for (const a of ACHIEVEMENTS) for (const locale of LOCALES) expect(a.title[locale], `${a.id}/${locale}`).toBeTruthy();
  });
});
