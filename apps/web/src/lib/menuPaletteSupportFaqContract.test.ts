import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("more-menu + palette self-serve Support FAQ", () => {
  it("exposes Support FAQ from More menu and shapes palette on Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(app).toMatch(/data-menu-support-faq/);
    expect(app).toMatch(/menu\.supportFaq/);
    expect(app).toMatch(/data-palette-tip/);
    expect(app).toMatch(/data-palette-support-faq/);
    expect(app).toMatch(/palette\.supportFaq/);
    expect(app).toMatch(/data-fold-module/);
    expect(app).toMatch(/data-make-chip/);
    expect(t("menu.supportFaq", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("menu.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
    expect(t("palette.tip", "en")).toMatch(/Living Device|wire|Support FAQ/i);
    expect(t("palette.tip", "pt-BR")).toMatch(/Dispositivo Vivo|fio|FAQ de Suporte/i);
    expect(t("palette.supportFaq", "en")).toMatch(/Support FAQ|palette|Living Device/i);
    expect(t("menu.foldModule", "en")).toMatch(/Make Chip|Living Device/i);
    expect(t("menu.foldModule", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo/i);
  });
});
