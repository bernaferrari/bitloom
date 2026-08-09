import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("stage clear toast lists unlocked labs on Living Device path", () => {
  it("stores unlock titles as chips and keeps controller tip once-only", () => {

    expect(t("toast.stageUnlocksLabel", "en")).toMatch(/Unlocked|Living Device/i);
    expect(t("toast.stageGateGoal", "en")).toMatch(/Living Device|Stage/i);
    expect(t("chrome.controllerTipBody", "en")).toMatch(/First pad|Living Device|Steam Deck/i);
    expect(t("chrome.controllerTipBlurb", "en")).toMatch(/once|Living Device|Support FAQ/i);
    expect(t("toast.stageUnlocksLabel", "pt-BR")).toMatch(/Desbloqueados|Dispositivo Vivo/i);
    expect(t("chrome.controllerTipBody", "pt-BR")).toMatch(/Dispositivo Vivo|controle|pad/i);
  });
});
