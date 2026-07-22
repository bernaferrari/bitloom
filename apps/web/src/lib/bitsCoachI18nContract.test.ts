import { describe, expect, it } from "vitest";
import { addOneWithWrap, buildBitsSnap, valueToBits } from "./bitsCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("bits coach i18n", () => {
  it("pt-BR blurbs teach two's complement width", () => {
    const neg = buildBitsSnap(valueToBits(0b1000, 4), "pt-BR");
    expect(neg.title).toMatch(/4-bit|Lab|número|numero/i);
    expect(neg.blurb.toLowerCase()).toMatch(/msb|negativo|complemento|sinal/);
    expect(neg.overflowNote.toLowerCase()).toMatch(/sem sinal|com sinal|unsigned|signed/);
    const all1 = buildBitsSnap([1, 1, 1, 1], "pt-BR");
    expect(all1.overflowNote.toLowerCase()).toMatch(/todos-1|−1|-1|complemento/);
    const wrap = addOneWithWrap([1, 1, 1, 1], "pt-BR");
    expect(wrap.wrapped).toBe(true);
    expect(wrap.note.toLowerCase()).toMatch(/envolv|wrap|mod/);
    const en = buildBitsSnap(valueToBits(1, 4), "en");
    expect(en.blurb).toMatch(/non-negative|MSB=0/i);
  });

  it("dock passes locale into bits builders", () => {
    expect(dock).toContain("buildBitsSnap(bits(), localeId())");
    expect(dock).toContain("addOneWithWrap(bits(), localeId())");
  });
});
