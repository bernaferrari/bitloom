import { describe, expect, it } from "vitest";
import { buildRegfileSnap, emptySlots } from "./regfileCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("regfile coach i18n", () => {
  it("pt-BR blurbs teach write port + read mux", () => {
    const hold = buildRegfileSnap({
      width: 2,
      sel: 0,
      we: 0,
      d: 1,
      slots: emptySlots(2),
      locale: "pt-BR",
    });
    expect(hold.title).toMatch(/Regfile|2×|2x/i);
    expect(hold.blurb.toLowerCase()).toMatch(/we=0|hold|mux|slot/);
    const wr = buildRegfileSnap({
      width: 4,
      sel: 2,
      we: 1,
      d: 1,
      slots: emptySlots(4),
      locale: "pt-BR",
    });
    expect(wr.title).toMatch(/4×|4x|Regfile/i);
    expect(wr.blurb.toLowerCase()).toMatch(/we=1|escreve|slot|borda/);
    const en = buildRegfileSnap({
      width: 2,
      sel: 1,
      we: 0,
      d: 0,
      slots: [0, 1],
      locale: "en",
    });
    expect(en.blurb).toMatch(/WE=0|hold|mux read/i);
  });

  it("dock passes locale into regfile builder", () => {
    expect(dock).toMatch(/buildRegfileSnap\(\{[\s\S]*?locale:\s*localeId\(\)/);
  });
});
