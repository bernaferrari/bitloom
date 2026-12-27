import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n";
import { LAB_GROUPS } from "./labCatalog";
import { labCopy, labText, type LabKey } from "./labText";

const slots = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();

describe("lab text", () => {
  it("keeps every slot of the English sentence in each language", () => {
    for (const [key, translations] of Object.entries(labCopy))
      for (const text of translations) {
        expect(text.trim(), key).not.toBe("");
        expect(slots(text), `${key} → ${text}`).toEqual(slots(key));
      }
  });

  it("fills slots in the order the language wants", () => {
    const vars = { actual: "$t3 = 4", expected: "$t3 = 5" };
    const key: LabKey = "Saw {actual} instead of {expected}.";
    expect(labText("en", key, vars)).toBe("Saw $t3 = 4 instead of $t3 = 5.");
    expect(labText("hi", key, vars)).toBe("$t3 = 5 की जगह $t3 = 4 मिला।");
  });

  it("names and describes every lab in every language", () => {
    for (const { id } of LOCALES)
      for (const group of LAB_GROUPS)
        for (const text of [group.title, group.sub, ...group.labs.flatMap((l) => [l.title, l.text])])
          expect(text[id], `${text.en} in ${id}`).toBeTruthy();
  });
});
