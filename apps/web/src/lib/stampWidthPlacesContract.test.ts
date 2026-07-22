import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("stamp width places modules", () => {
  it("stampWidthModules places C-SUBCIRCUIT from foundry inventory", () => {
    expect(app).toMatch(/function stampWidthModules/);
    const i = app.indexOf("function stampWidthModules");
    const body = app.slice(i, i + 1800);
    expect(body).toMatch(/placeComponent\(/);
    expect(body).toMatch(/C-SUBCIRCUIT/);
    expect(body).toMatch(/refCircuitId/);
    expect(body).toMatch(/loadFoundryFloor|foundryFloor|floor\.modules/);
    expect(body).toMatch(/touchModuleUse/);
    // must not be status-only stub
    expect(body).not.toMatch(/setStatus\(stampStatusLine/);
  });

  it("chainWidthModules adds wires between stamped modules", () => {
    const i = app.indexOf("function chainWidthModules");
    const body = app.slice(i, i + 1200);
    expect(body).toMatch(/stampChainSegments/);
    expect(body).toMatch(/addWire\(/);
    expect(body).toMatch(/C-SUBCIRCUIT/);
  });

  it("stamp/chain status and seq D/Q blurbs are localized", () => {
    expect(app).toMatch(/status\.stampNeedFold|status\.stampDone/);
    expect(dock).toMatch(/coach\.seq\.dMatchesQ/);
    expect(t("status.stampNeedFold", "pt-BR")).toMatch(/Make Chip|carimb|chip|selado/i);
    expect(t("coach.seq.dDiffersQ", "pt-BR")).toMatch(/D difere|amostra/i);
  });
});
