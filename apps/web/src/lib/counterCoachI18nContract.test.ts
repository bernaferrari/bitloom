import { describe, expect, it } from "vitest";
import { buildCounterSnap } from "./counterCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("counter coach i18n", () => {
  it("pt-BR blurbs teach modular binary time", () => {
    const mid = buildCounterSnap({ width: 2, q: 1, locale: "pt-BR" });
    expect(mid.title).toMatch(/Contador|counter|2-bit/i);
    expect(mid.blurb.toLowerCase()).toMatch(/posedge|bits|gray|próxima|proxima/);
    const wrap = buildCounterSnap({ width: 2, q: 3, locale: "pt-BR" });
    expect(wrap.next).toBe(0);
    expect(wrap.blurb.toLowerCase()).toMatch(/wrap|modular|binário|binario/);
    const en = buildCounterSnap({ width: 2, q: 0, locale: "en" });
    expect(en.blurb).toMatch(/Next posedge|Binary time|bits may flip/i);
  });

  it("dock passes locale into counter builder", () => {
    expect(dock).toContain(
      "buildCounterSnap({ width: cntWidth(), q: cntQ(), locale: localeId() })",
    );
  });
});
