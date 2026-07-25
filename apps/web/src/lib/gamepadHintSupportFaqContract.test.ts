import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("gamepad/Deck hint bar self-serves Support FAQ", () => {
  it("deep-links deck topic from persistent controller hint", () => {
    expect(supportFaqCoverageIds()).toContain("deck");
    expect(app).toMatch(/data-gamepad-hint/);
    expect(app).toMatch(/data-gamepad-hint-support-faq/);
    expect(app).toMatch(/banner\.gamepadSupport/);
    expect(app).toMatch(/data-support-faq=\"deck\"/);
    expect(t("banner.gamepadSupport", "en")).toMatch(/Support FAQ|Deck|Living Device/i);
    expect(t("banner.gamepadSupport", "pt-BR")).toMatch(/FAQ de Suporte|Deck|Dispositivo Vivo/i);
    expect(t("banner.deckHint", "en")).toMatch(/Living Device|Support FAQ/i);
    expect(t("banner.controllerHint", "pt-BR")).toMatch(/Dispositivo Vivo|FAQ de Suporte/i);
    const lang = supportFaqItems("en").find((x) => x.id === "language")!;
    expect(lang.a).toMatch(/Deck|sealed chips|progress/i);
  });
});
