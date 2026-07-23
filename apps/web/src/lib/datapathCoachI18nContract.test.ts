import { describe, expect, it } from "vitest";
import { buildDatapathSnap } from "./datapathCoach";
import { localizeCoachFace } from "./coachFaceCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("datapath coach i18n", () => {
  it("localizes titles and control/path lines under pt-BR", () => {
    const add = buildDatapathSnap("add", "pt-BR");
    expect(add.title).toMatch(/ADD|tipo R/i);
    expect(add.title).not.toBe("R-type ADD");
    expect(add.blurb).toMatch(/ciclo|regs|ALU/i);
    expect(add.asm).toMatch(/add rd/);

    const beq = buildDatapathSnap("beq", "pt-BR");
    expect(beq.title).toMatch(/branch|igual/i);
    expect(beq.title).not.toMatch(/Branch if equal/i);
    expect(beq.pathLine.toLowerCase()).toMatch(/compara|alvo|npc/);
    expect(beq.ctrlLine.toLowerCase()).toMatch(/tomado|tgt|branch/);
    const lw = buildDatapathSnap("lw", "pt-BR");
    expect(lw.title).toMatch(/load|lw/i);
    expect(lw.pathLine).toMatch(/end/);
    expect(lw.pathLine).not.toMatch(/addr/);

    const lwEn = buildDatapathSnap("lw", "en");
    expect(lwEn.title).toMatch(/Load word/);
    expect(lwEn.pathLine).toMatch(/addr/);

    // face fallback still works if EN title leaks
    expect(localizeCoachFace("R-type ADD", "pt-BR")).toMatch(/ADD|tipo R/i);
    expect(dock).toMatch(/localizeCoachFace\(dpSnap\(\)!\.title/);
    expect(dock).toMatch(/localizeCoachFace\(dpSnap\(\)!\.ctrlLine/);
  });
});
