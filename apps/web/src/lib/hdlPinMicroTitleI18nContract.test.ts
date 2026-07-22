import { describe, expect, it } from "vitest";
import { buildHdlSnap } from "./hdlCoach";
import { buildMicroSnap } from "./microCoach";
import { localizeCoachFace } from "./coachFaceCopy";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("hdl pinLine + micro titles i18n", () => {
  it("localizes pin counts, micro-op titles, and decode-cost chips under pt-BR", () => {
    const and = buildHdlSnap("and2", "pt-BR");
    expect(and.title).toMatch(/função|funcao|AND/i);
    expect(and.pinLine).toMatch(/ent|sai/);
    expect(and.pinLine).not.toMatch(/\bin\b/);
    expect(buildHdlSnap("and2", "en").pinLine).toMatch(/in|out/);

    const pins = buildHdlSnap("pins_count", "pt-BR");
    expect(pins.pinLine).toMatch(/3 ent/);
    expect(pins.pinLine).toMatch(/2 sai/);

    const mem = buildMicroSnap("load_rm", "pt-BR");
    expect(mem.title.toLowerCase()).toMatch(/mem|add/);
    expect(mem.title).not.toBe("Mem-src ADD");
    const jcc = buildMicroSnap("jcc_fuse", "pt-BR");
    expect(jcc.title.toLowerCase()).toMatch(/desvio|compare|branch/);
    expect(jcc.title).not.toBe("Compare + branch");

    expect(localizeCoachFace("2 in · 1 out", "pt-BR")).toMatch(/ent|sai/);
    expect(localizeCoachFace("Compare + branch", "pt-BR")).toMatch(/desvio|compare/i);
    expect(localizeCoachFace("Mem-src ADD", "pt-BR")).toMatch(/mem/i);

    expect(t("coach.decodeCost.low", "pt-BR")).toMatch(/baixo/i);
    expect(t("coach.decodeCost.high", "pt-BR")).toMatch(/alto/i);
    expect(dock).toMatch(/coach\.decodeCost\.low/);
    expect(dock).toMatch(/coach\.decodeCost\.high/);
    expect(dock).not.toMatch(/coach\.chip\.decode", localeId\(\)\)\} \{microSnap\(\)!\.decodeCost\}/);
  });
});
