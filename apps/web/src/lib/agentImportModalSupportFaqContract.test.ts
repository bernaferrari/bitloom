import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("AI agent + Logisim import modals self-serve Support FAQ", () => {
  it("deep-links testStructure/hierarchy and localizes import status", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(app).toMatch(/data-agent-panel-support-faq/);
    expect(app).toMatch(/data-import-modal-support-faq/);
    expect(app).toMatch(/share\.aiSupport/);
    expect(app).toMatch(/share\.importSupport/);
    expect(app).toMatch(/share\.importOk/);
    expect(app).toMatch(/share\.importBlocked/);
    expect(app).not.toMatch(/r\(\)\.ok \? "ok" : "blocked"/);
    expect(t("share.aiSupport", "en")).toMatch(/Support FAQ|AI|Living Device/i);
    expect(t("share.aiSupport", "pt-BR")).toMatch(/FAQ de Suporte|IA|Dispositivo Vivo/i);
    expect(t("share.importSupport", "en")).toMatch(/Support FAQ|Logisim|Living Device/i);
    expect(t("share.importBlocked", "pt-BR")).toMatch(/bloqueado/i);
    expect(t("share.importOk", "en")).toBe("ok");
  });
});
