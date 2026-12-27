import { describe, expect, it } from "vitest";
import type { Text } from "../i18n";
import { HINTS } from "./hints";
import { LESSONS } from "./lessons";
import { translatedKeys } from "./lessonTranslations";
import { LEVELS } from "./levels";

const LOCALES = ["pt", "fr", "hi", "zh-TW", "zh-CN"] as const;
const texts = new Map<string, Text>();
for (const [id, lesson] of Object.entries(LESSONS)) {
  texts.set(`${id}.s`, lesson.simple);
  texts.set(`${id}.d`, lesson.deeper);
}
for (const [id, rungs] of Object.entries(HINTS)) rungs.forEach((rung, i) => texts.set(`${id}.h${i + 1}`, rung));

describe("lessons and hints in every language", () => {
  it("never shows the English text in another language", () => {
    const english = [...texts].flatMap(([key, text]) =>
      LOCALES.filter((locale) => !text[locale] || text[locale] === text.en).map((locale) => `${key} ${locale}`),
    );
    expect(english).toEqual([]);
  });

  it("only translates text that exists", () => {
    expect(translatedKeys.filter((key) => !texts.has(key))).toEqual([]);
    expect(LEVELS.filter((level) => !HINTS[level.id] || !LESSONS[level.id])).toEqual([]);
  });

  it("keeps the numbers that matter in each language", () => {
    // A translated hint must still name the same final cost.
    const lost = translatedKeys.flatMap((key) => {
      const text = texts.get(key)!;
      const cost = /(\d+) gates\.?$/.exec(text.en)?.[1];
      return cost ? LOCALES.filter((locale) => !text[locale]!.includes(cost)).map((locale) => `${key} ${locale}`) : [];
    });
    expect(lost).toEqual([]);
  });
});
