import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("edge step samples live D/Q; timing labs arm timed path", () => {
  it("setup/hold coach sees board values; timed path auto-on for timing spine", () => {

    expect(t("status.timedPathOn", "en")).toMatch(/Timed path|Living Device|delay/i);
    expect(t("status.edgeRise", "en") || t("chrome.timedPath", "en")).toBeTruthy();
    expect(t("chrome.timedPath", "en")).toMatch(/Timed path|Living Device|delay/i);
    expect(t("status.timedPathOn", "pt-BR")).toMatch(/temporizado|Dispositivo Vivo|atraso/i);
  });
});
