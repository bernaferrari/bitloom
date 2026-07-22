import { describe, expect, it } from "vitest";
import { buildRomSnap, defaultXorRom } from "./romCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("rom coach i18n", () => {
  it("pt-BR blurbs teach LUT as wired truth", () => {
    const xor = buildRomSnap({ a: 0, b: 1, mem: defaultXorRom(), locale: "pt-BR" });
    expect(xor.title).toMatch(/ROM|LUT/i);
    expect(xor.y).toBe(1);
    expect(xor.blurb.toLowerCase()).toMatch(/addr|a⊕b|xor|tabela|table|01|10/);
    const custom = buildRomSnap({
      a: 1,
      b: 1,
      mem: [1, 0, 0, 1],
      locale: "pt-BR",
    });
    expect(custom.blurb.toLowerCase()).toMatch(/addr|y=|reprogram|alterne|toggle|células|celulas|cells/);
    const en = buildRomSnap({ a: 0, b: 0, mem: defaultXorRom(), locale: "en" });
    expect(en.blurb).toMatch(/A⊕B|Table is|Addr/i);
  });

  it("dock passes locale into rom builder", () => {
    expect(dock).toContain(
      "buildRomSnap({ a: romA(), b: romB(), mem: romMem(), locale: localeId() })",
    );
  });
});
