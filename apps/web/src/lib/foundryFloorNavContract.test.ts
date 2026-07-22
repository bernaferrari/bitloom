import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("foundry floor nav honesty", () => {
  it("goFoundryFloorNav persists via project store not no-op stubs", () => {
    expect(app).toMatch(/function goFoundryFloorNav|goFoundryFloorNav\(/);
    const i = app.indexOf("function goFoundryFloorNav");
    const body = app.slice(i, i + 1600);
    expect(body).toMatch(/ensureFoundryFloorCircuit/);
    expect(body).toMatch(/addCircuitToProject/);
    expect(body).toMatch(/saveProject/);
    expect(body).toMatch(/setProjectLive/);
    // reject no-op save + fake circuitId floor only
    expect(body).not.toMatch(/saveProject:\s*\(\)\s*=>\s*\{\s*\}/);
    expect(body).not.toMatch(/circuitId:\s*"floor"/);
    expect(body).toMatch(/status\.foundryFloorOpen|status\.foundryFloorFail/);
  });

  it("foldModule is async so await foldSelectionToModule is legal", () => {
    expect(app).toMatch(/async function foldModule/);
  });

  it("pt-BR foundry floor status teaches inventory", () => {
    expect(t("status.foundryFloorOpen", "pt-BR")).toMatch(/Foundry|inventário|carimbo/i);
  });
});
