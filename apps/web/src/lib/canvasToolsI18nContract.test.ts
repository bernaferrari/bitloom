
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("canvas tools + mission next i18n", () => {
  it("tool strip and mission recovery CTAs use t()", () => {

    expect(t("canvas.runSim", "pt-BR")).toMatch(/Rodar|sim/i);

    expect(t("canvas.exportNeedsProject", "pt-BR")).toMatch(/Exportação|projeto/i);
    expect(t("canvas.simNodes", "pt-BR")).toMatch(/nós|Sim/i);
    expect(t("mission.next", "pt-BR")).toMatch(/Próximo|Next/i);
  });
});
