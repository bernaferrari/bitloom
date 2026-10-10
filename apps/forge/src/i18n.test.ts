import { describe, expect, it } from "vitest";
import { partBlurb, stringKeys, translate, type Locale } from "./i18n";
import "./i18n-fr";
import "./i18n-hi";
import "./i18n-zh-TW";
import "./i18n-zh-CN";

const PART_KINDS = ["switch", "button", "number", "clock", "const", "led", "probe", "seg7", "hex", "screen", "not", "buf", "and", "or", "nand", "nor", "xor", "xnor", "split", "merge", "mux", "demux", "decoder", "add", "cmp", "dff", "reg", "counter", "ram", "rom"];

describe.each<Locale>(["hi", "zh-TW", "zh-CN"])("%s translations", (locale) => {
  it("cover every key in the English UI string table", () => {
    const have = new Set(stringKeys(locale));
    const missing = stringKeys("en").filter((k) => !have.has(k));
    if (missing.length) console.warn(`${locale}: ${missing.length} missing keys\n  ${missing.join("\n  ")}`);
    expect(missing).toEqual([]);
  });

  it("keep every {placeholder} of the English string", () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(" ");
    const wrong = stringKeys(locale).filter((k) => holes(translate(locale, k)) !== holes(translate("en", k)));
    expect(wrong).toEqual([]);
  });

  it("describe every part", () => {
    const missing = PART_KINDS.filter((k) => partBlurb(locale, k, "") === "");
    expect(missing).toEqual([]);
  });
});
