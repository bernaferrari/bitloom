import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("named resources i18n + home path first lab", () => {
  it("localizes Version/Group/Circuit names and opens stage labPath[0]", () => {
    expect(t("status.groupName", "pt-BR")).toMatch(/Grupo/);
    expect(t("status.versionName", "pt-BR")).toMatch(/Versão|Versao/);
    expect(t("status.circuitName", "pt-BR")).toMatch(/Circuito/);
    expect(app).toMatch(/status\.groupName/);
    expect(app).toMatch(/status\.versionName/);
    expect(app).toMatch(/status\.circuitName/);
    expect(app).not.toMatch(/`Group \$\{/);
    expect(app).not.toMatch(/`Version \$\{/);
    expect(app).not.toMatch(/addCircuitToProject\([^,]+, `Circuit \$\{n\}`\)/);
    expect(home).toMatch(/currentStage\(/);
    expect(home).toMatch(/st\?\.labPath\?\.\[0\]/);
    expect(home).toMatch(/seedForMissionId\(first\)/);
    expect(home).toMatch(/openLab\(title, seed, first\)/);
    expect(home).toMatch(/capsuleTitle/);
  });
});
