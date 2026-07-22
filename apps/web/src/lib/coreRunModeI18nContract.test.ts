import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { localizeCoachFace } from "./coachFaceCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("core run mode i18n", () => {
  it("localizes single/pipe5 mode chip and run stats under pt-BR", () => {
    expect(t("coach.runModeSingle", "pt-BR")).toMatch(/ciclo/i);
    expect(t("coach.runModeSingle", "pt-BR")).not.toBe("single");
    expect(t("coach.runModePipe5", "pt-BR")).toMatch(/pipe|estágio|estagio/i);
    expect(t("coach.runModePipe5", "en")).toMatch(/pipe|stage/i);
    expect(t("coach.runCyc", "pt-BR")).toMatch(/ciclo/i);
    expect(localizeCoachFace("PASS", "pt-BR")).toMatch(/passou|ok|pass/i);
    expect(localizeCoachFace("FAIL", "pt-BR")).toMatch(/falh|fail/i);
    expect(dock).toMatch(/coach\.runModePipe5/);
    expect(dock).toMatch(/coach\.runModeSingle/);
    expect(dock).toMatch(/data-run-mode/);
    // mode chip is not raw enum text
    expect(dock).not.toMatch(/data-run-mode>\s*\{runSnap\(\)!\.mode\}/);
  });
});
