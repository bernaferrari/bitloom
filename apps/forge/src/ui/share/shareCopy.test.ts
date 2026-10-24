import { describe, expect, it } from "vitest";
import { LOCALES } from "../../i18n";
import { SHARE_COPY_KEYS, shareCopyEntry, shareText } from "./shareCopy";

describe("share copy", () => {
  it("has every string in every language, with the same placeholders", () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(" ");
    for (const key of SHARE_COPY_KEYS) {
      const entry = shareCopyEntry(key);
      for (const { id } of LOCALES) {
        expect(entry[id], `${key} · ${id}`).toBeTruthy();
        expect(holes(entry[id]!), `${key} · ${id}`).toBe(holes(entry.en));
      }
    }
  });

  it("fills placeholders", () => {
    expect(shareText("en", "gates", { n: 4 })).toBe("4 gates");
    expect(shareText("pt", "rowsRight", { n: 1, total: 4 })).toBe("1 de 4 certas");
  });
});
