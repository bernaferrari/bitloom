import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Make Chip seal status teaches full factory next steps", () => {
  it("seal/ports/hint name stamp, wire, guts, demand", () => {
    expect(app).toMatch(/status\.makeChipSealedPorts|makeChipSealedPorts/);
    expect(app).toMatch(/clear\.foldHint|status\.makeChipSealed/);
    expect(t("status.makeChipSealed", "en")).toMatch(/Living Device|stamp|armed|Esc/i);
    expect(t("status.makeChipSealedPorts", "en")).toMatch(/stamp|wire|ports|double-click|guts/i);
    expect(t("status.makeChipSealedPorts", "pt-BR")).toMatch(/carimb|portas|duplo|entranhas/i);
    expect(t("clear.foldHint", "en")).toMatch(/Living Device|demand|stamp|Seal/i);
    expect(t("living.makeChipTip", "en")).toMatch(/Make Chip|stamp|Living Device|demand/i);
    expect(t("living.makeChipTip", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|demanda/i);
  });
});
