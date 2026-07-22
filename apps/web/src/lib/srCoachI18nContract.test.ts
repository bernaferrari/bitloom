import { describe, expect, it } from "vitest";
import { buildJkSnap, buildSrSnap } from "./srCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("sr coach i18n", () => {
  it("pt-BR SR/JK blurbs teach latch vs edge FF", () => {
    const hold = buildSrSnap({ s: 0, r: 0, q: 1, locale: "pt-BR" });
    expect(hold.title).toMatch(/SR|NOR|Latch/i);
    expect(hold.blurb.toLowerCase()).toMatch(/hold|memória|memoria|borda/);
    const illegal = buildSrSnap({ s: 1, r: 1, q: 0, locale: "pt-BR" });
    expect(illegal.blurb.toLowerCase()).toMatch(/ilegal|metaest|corrida|11/);
    const set = buildSrSnap({ s: 1, r: 0, q: 0, locale: "pt-BR" });
    expect(set.blurb.toLowerCase()).toMatch(/set|async|clock/);
    const jk = buildJkSnap({ j: 1, k: 1, q: 0, locale: "pt-BR" });
    expect(jk.title).toMatch(/JK|estado/i);
    expect(jk.blurb.toLowerCase()).toMatch(/toggle|borda|¬q|~q|\^q|q=/);
    const en = buildSrSnap({ s: 0, r: 0, q: 0, locale: "en" });
    expect(en.blurb).toMatch(/hold|memory|Cross-coupled/i);
  });

  it("dock passes locale into SR/JK builders", () => {
    expect(dock).toContain("buildSrSnap({ s: srS(), r: srR(), q: srQ(), locale: localeId() })");
    expect(dock).toContain("buildJkSnap({ j: jkJ(), k: jkK(), q: jkQ(), locale: localeId() })");
  });
});
