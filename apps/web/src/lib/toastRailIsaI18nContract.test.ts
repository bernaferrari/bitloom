
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ISA_FAMILIES } from "./isaLab";
import { isaFamilyCopy, isaFamilyCoverageIds } from "./isaCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("toast/rail + ISA i18n", () => {
  it("high-traffic toasts and ISA families localize", () => {

    expect(t("chrome.keyboardKeys", "pt-BR")).toMatch(/Espaço|fio|desfazer/i);

    for (const f of ISA_FAMILIES) {
      expect(isaFamilyCoverageIds()).toContain(f.id);
      expect(isaFamilyCopy(f.id, "pt-BR", f).blurb.length).toBeGreaterThan(10);
    }
    expect(t("toast.bridgeHolds", "pt-BR")).toMatch(/Ponte|ok/i);
  });
});
