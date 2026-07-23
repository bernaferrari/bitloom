import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("welcome, place starter, timed path name Living Device", () => {
  it("entry pitch and place/timed chrome point at Living Device fabric", () => {
    expect(t("welcome.title", "en")).toMatch(/Living Device|signals|Seal|demand/i);
    expect(t("welcome.title", "pt-BR")).toMatch(/Dispositivo Vivo|sinais|Sele|demanda/i);
    expect(t("welcome.body", "en")).toMatch(/Living Device|Make Chip/i);
    expect(t("cta.placeStarter", "en")).toMatch(/Living Device|starter/i);
    expect(t("cta.placeStarter", "pt-BR")).toMatch(/Dispositivo Vivo|base/i);
    expect(t("dock.placeAria", "en")).toMatch(/Living Device|Place/i);
    expect(t("dock.placeAria", "pt-BR")).toMatch(/Dispositivo Vivo|Colocar/i);
    expect(t("chrome.timedPath", "en")).toMatch(/Timed path|delay/i);
    expect(t("status.timedPathOn", "en")).toMatch(/Living Device|delay/i);
    expect(t("status.timedPathOff", "en")).toMatch(/Living Device|instant/i);
    expect(t("status.timedPathOn", "pt-BR")).toMatch(/Dispositivo Vivo|atraso/i);
    expect(t("onboard.title", "en")).toMatch(/Living Device|First hour/i);
    expect(app).toMatch(/dock\.placeAria/);
    expect(app).toMatch(/id === "place"/);
  });
});
