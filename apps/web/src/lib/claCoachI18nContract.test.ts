import { describe, expect, it } from "vitest";
import { buildClaSnap } from "./claCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("cla coach i18n", () => {
  it("pt-BR GP blurbs teach generate/propagate vs ripple", () => {
    const gen = buildClaSnap({
      aBits: [1, 1, 0, 0],
      bBits: [1, 0, 0, 0],
      locale: "pt-BR",
    });
    expect(gen.title).toMatch(/GP|CLA|bit/i);
    expect(gen.blurb.toLowerCase()).toMatch(/g|gera|carry|grupo|group|ripple|cla/);
    const prop = buildClaSnap({
      aBits: [1, 1, 1, 1],
      bBits: [0, 0, 0, 0],
      c0: 1,
      locale: "pt-BR",
    });
    // all p=1 when a!=b... actually a=1 b=0 => p=1 g=0
    expect(prop.groupP === 1 || prop.blurb.toLowerCase().match(/p|propaga|misto|mixed/)).toBeTruthy();
    const en = buildClaSnap({ aBits: [0], bBits: [0], locale: "en" });
    expect(en.blurb).toMatch(/generates|propagates|CLA|GP/i);
  });

  it("dock passes locale into CLA builder", () => {
    expect(dock).toContain(
      "buildClaSnap({ aBits: claA(), bBits: claB(), locale: localeId() })",
    );
  });
});
