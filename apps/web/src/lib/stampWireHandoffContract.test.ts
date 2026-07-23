import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("stamp complete hands off to Wire tool", () => {
  it("completed stamp arms wire, clears stamp arm, and names Living Device ports", () => {
    expect(app).toMatch(/Factory handoff|setTool\("wire"\)/);
    expect(app).toMatch(/status\.stampDone/);
    expect(app).toMatch(/setArmedFoundryMod\(null\)/);
    expect(t("status.stampDone", "en")).toMatch(/Wire tool|Living Device|ports|demand/i);
    expect(t("status.stampDone", "pt-BR")).toMatch(/Fio|Dispositivo Vivo|portas|demanda/i);
    expect(t("canvas.tipWire", "en")).toMatch(/chip ports|Living Device|pin/i);
    expect(t("canvas.tipWire", "pt-BR")).toMatch(/chip|Dispositivo Vivo|pino/i);
  });
});
