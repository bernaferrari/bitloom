
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const canvas = readFileSync(join(here, "../editor/CircuitCanvas.tsx"), "utf8");
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const rail = readFileSync(join(here, "../editor/MissionRailHost.tsx"), "utf8");

describe("canvas tools + mission next i18n", () => {
  it("tool strip and mission recovery CTAs use t()", () => {
    expect(canvas).toMatch(/canvas\.toolSelect|canvas\.toolWire|canvas\.runSim/);
    expect(canvas).toMatch(/canvas\.undo|canvas\.redo/);
    expect(canvas).not.toMatch(/>\s*Select \(V\)\s*</);
    expect(canvas).not.toMatch(/>\s*Run sim\s*</);
    expect(mp).toMatch(/mission\.fillFirstRow|mission\.next/);
    expect(rail).toMatch(/rail\.freePlayPlain|rail\.startFirstLight/);
    expect(t("canvas.runSim", "pt-BR")).toMatch(/Rodar|sim/i);
    expect(canvas).toMatch(/canvas\.simNodes|canvas\.placedType|canvas\.exportNeedsProject/);
    expect(canvas).not.toMatch(/Export needs a saved project/);
    expect(canvas).not.toMatch(/`Placed \$\{/);
    expect(t("canvas.exportNeedsProject", "pt-BR")).toMatch(/Exportação|projeto/i);
    expect(t("canvas.simNodes", "pt-BR")).toMatch(/nós|Sim/i);
    expect(t("mission.next", "pt-BR")).toMatch(/Próximo|Next/i);
  });
});
