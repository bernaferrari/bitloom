import { describe, expect, it } from "vitest";
import { buildMicroSnap } from "./microCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("micro coach i18n", () => {
  it("pt-BR cases teach CISC µop vs RV split", () => {
    const add = buildMicroSnap("add_reg", "pt-BR");
    expect(add.blurb.toLowerCase()).toMatch(/µop|x86|amigável|amigavel/);
    expect(add.takeaway.toLowerCase()).toMatch(/cisc|risc|µop|frontend/);
    expect(add.microOps[0]!.note.toLowerCase()).toMatch(/alu|µop|reg/);
    const mem = buildMicroSnap("load_rm", "pt-BR");
    expect(mem.blurb.toLowerCase()).toMatch(/load|add|decode/);
    expect(mem.takeaway.toLowerCase()).toMatch(/memória|memoria|µop|decode/);
    const jcc = buildMicroSnap("jcc_fuse", "pt-BR");
    expect(jcc.blurb.toLowerCase()).toMatch(/flag|branch|rv|x86/);
    expect(jcc.takeaway.toLowerCase()).toMatch(/isa|decode|branch/);
    const en = buildMicroSnap("add_reg", "en");
    expect(en.blurb).toMatch(/friendly case/i);
  });

  it("dock passes locale into micro builder", () => {
    expect(dock).toContain("buildMicroSnap(microCase(), localeId())");
  });
});
