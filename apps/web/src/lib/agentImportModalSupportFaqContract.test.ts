import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("AI agent + Logisim import modals self-serve Support FAQ", () => {
  it("deep-links dedicated ai/logisim topics and localizes import status", () => {
    expect(supportFaqCoverageIds()).toContain("ai");
    expect(supportFaqCoverageIds()).toContain("logisim");

    expect(t("share.aiSupport", "en")).toMatch(/Support FAQ|AI|Living Device/i);
    expect(t("share.aiSupport", "pt-BR")).toMatch(/FAQ de Suporte|IA|Dispositivo Vivo/i);
    expect(t("share.importSupport", "en")).toMatch(/Support FAQ|Logisim|Living Device/i);
    expect(t("share.importBlocked", "pt-BR")).toMatch(/bloqueado/i);
    expect(t("share.importOk", "en")).toBe("ok");
    const ai = supportFaqItems("en").find((x) => x.id === "ai")!;
    const lg = supportFaqItems("en").find((x) => x.id === "logisim")!;
    expect(ai.a).toMatch(/typed tools|sandbox|Accept|Predict/i);
    expect(lg.a).toMatch(/Exact|Unsupported|Living Device|circ/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "ai")!.a).toMatch(/Dispositivo Vivo|isolada|Prever/i);
  });
});
