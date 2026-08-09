import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

const seeds = readFileSync(join(root, "apps/web/src/editor/starterSeeds.ts"), "utf8");

describe("wire-bridge rescue opens Support FAQ softlock + blank board toast", () => {
  it("deep-links Support FAQ and drops blank-canvas coach calque", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");

    expect(seeds).not.toMatch(/Blank canvas · Living Device/);

    expect(t("coach.wireBridgeSupport", "en")).toMatch(/Support FAQ|Living Device|wire-bridge/i);
    expect(t("coach.wireBridgeSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|ponte/i);
    expect(t("dock.clearedTip", "en")).toMatch(/Living Device/i);
    expect(t("dock.reviewCircuit", "en")).toMatch(/Living Device/i);
    expect(t("dock.clearedPathTip", "en")).toMatch(/Living Device/i);
    expect(coachToastCopy("Blank board · Living Device", "en")).toMatch(/Blank board|Living Device/i);
    expect(coachToastCopy("Blank board · Living Device", "pt-BR")).toMatch(/Placa|Dispositivo Vivo/i);
    expect(coachToastCopy("Blank board · Living Device", "en").toLowerCase()).not.toMatch(/\bcanvas\b/);
  });
});
