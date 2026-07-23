import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("max Demand Dial points at Make Chip on Living Device", () => {
  it("exposes max-tier tip and attributes for Deck checklist", () => {
    expect(app).toMatch(/data-demand-dial/);
    expect(app).toMatch(/data-demand-level=/);
    expect(app).toMatch(/data-demand-max=/);
    expect(app).toMatch(/data-demand-max-tip/);
    expect(app).toMatch(/data-demand-raise-maxed=/);
    expect(app).toMatch(/living\.demandMaxHint/);
    expect(app).toMatch(/living\.demandMaxMakeChip/);
    expect(app).toMatch(/demandLevel\(\) >= 5/);
    expect(t("living.demandMaxHint", "en")).toMatch(/Make Chip|Computer|demand/i);
    expect(t("living.demandMaxMakeChip", "en")).toMatch(/Make Chip|stamp|Living Device/i);
    expect(t("living.demandMaxHint", "pt-BR")).toMatch(/Make Chip|Computador|demanda/i);
    expect(t("living.demandMaxMakeChip", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|carimb/i);
  });
});
