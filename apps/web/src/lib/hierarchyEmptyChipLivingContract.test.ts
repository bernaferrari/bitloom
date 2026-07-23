import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("hierarchy empty-chip and Up chrome name Living Device", () => {
  it("inside-chip empty copy differs from root; open guts + Up keep Living Device fabric", () => {
    expect(app).toMatch(/data-empty-chip-up/);
    expect(app).toMatch(/status\.openModule|status\.insideChip|status\.upToParent/);
    expect(app).toMatch(/t\("status\.openModule"/);
    expect(t("canvas.tipEmpty", "en")).toMatch(/root board|Empty root|Living Device/i);
    expect(t("canvas.tipEmptyInside", "en")).toMatch(/Inside a chip|black-box|Up|Living Device/i);
    expect(t("canvas.tipEmpty", "en")).not.toMatch(/Inside a chip/i);
    expect(t("canvas.tipEmptyInside", "en")).not.toMatch(/root board|Empty root board/i);
    expect(t("module.up", "en")).toMatch(/Living Device|Up|parent/i);
    expect(t("module.tip", "en")).toMatch(/Living Device|Make Chip|Up|black-box/i);
    expect(t("status.openModule", "en")).toMatch(/Living Device|chip|Up|parent|\{name\}/i);
    expect(t("status.insideChip", "en")).toMatch(/Living Device|chip|Up|parent|\{name\}/i);
    expect(t("status.upToParent", "en")).toMatch(/Living Device|parent|fabric/i);
    expect(t("canvas.tipEmptyInside", "pt-BR")).toMatch(/Dispositivo Vivo|chip|Subir|caixa-preta/i);
    expect(t("module.up", "pt-BR")).toMatch(/Dispositivo Vivo|Subir|pai/i);
    expect(t("status.openModule", "pt-BR")).toMatch(/Dispositivo Vivo|chip|Subir/i);
    expect(t("status.insideChip", "pt-BR")).toMatch(/Dispositivo Vivo|chip|Subir/i);
  });
});
