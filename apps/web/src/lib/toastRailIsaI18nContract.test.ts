
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ISA_FAMILIES } from "./isaLab";
import { isaFamilyCopy, isaFamilyCoverageIds } from "./isaCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("toast/rail + ISA i18n", () => {
  it("high-traffic toasts and ISA families localize", () => {
    expect(app).toMatch(/toast\.bridgeHolds|toast\.truthGreen|toast\.ioReady/);
    expect(app).toMatch(/cta\.openQuestLock|cta\.continueBoolean|cta\.seeAllPaths/);
    expect(app).toMatch(/chrome\.keyboardDeck|chrome\.partsLibrary/);
    expect(app).toMatch(/chrome\.keyboardKeys|chrome\.keyboardDeckLoop/);
    expect(app).not.toMatch(/Space pan · W wire/);
    expect(t("chrome.keyboardKeys", "pt-BR")).toMatch(/Espaço|fio|desfazer/i);
    expect(app).not.toMatch(/>\s*Bridge holds\s*</);
    expect(app).not.toMatch(/>\s*Truth table green/);
    for (const f of ISA_FAMILIES) {
      expect(isaFamilyCoverageIds()).toContain(f.id);
      expect(isaFamilyCopy(f.id, "pt-BR", f).blurb.length).toBeGreaterThan(10);
    }
    expect(t("toast.bridgeHolds", "pt-BR")).toMatch(/Ponte|ok/i);
  });
});
