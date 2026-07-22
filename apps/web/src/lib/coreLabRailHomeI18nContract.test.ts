
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const core = readFileSync(join(here, "../editor/CoreLabPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("core lab + rail + home chrome i18n", () => {
  it("core modes/run/pass and rail CTAs use t()", () => {
    expect(core).toMatch(/core\.modeSingle/);
    expect(core).toMatch(/core\.modePipe5/);
    expect(core).toMatch(/core\.runProgram/);
    expect(core).toMatch(/core\.passRegs/);
    expect(core).toMatch(/core\.help/);
    expect(core).not.toMatch(/>\s*Run program\s*</);
    expect(core).not.toMatch(/>\s*Single-cycle\s*</);
    expect(app).toMatch(/rail\.startFirstLight|rail\.freePlay|rail\.labGlossary/);
    expect(home).toMatch(/home\.practiceQuiz|home\.architecturePaths|home\.scaleLadder/);
    expect(t("core.runProgram", "pt-BR")).toMatch(/Rodar/);
    expect(t("core.passRegs", "en")).toMatch(/PASS/);
  });
});
