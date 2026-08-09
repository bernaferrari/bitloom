import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("stuck not-tip, edge, module, privacy Support FAQ + MIT exam depth", () => {
  it("deep-links testStructure hierarchy softlock and deepens exam/mit answers", () => {
    for (const id of ["testStructure", "hierarchy", "softlock", "exam", "mit"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }
    expect(app).toMatch(/data-not-tip-support-faq/);
    expect(app).toMatch(/data-seq-edge-tip-support-faq/);
    expect(app).toMatch(/data-module-tip-support-faq/);
    expect(app).toMatch(/data-privacy-tip-support-faq/);
    expect(t("stuck.notTipSupport", "en")).toMatch(/Support FAQ|stuck|Living Device/i);
    expect(t("status.edgeStepSupport", "en")).toMatch(/Support FAQ|edge|Living Device/i);
    expect(t("module.tipSupport", "pt-BR")).toMatch(/FAQ de Suporte|hierarquia|Dispositivo Vivo/i);
    expect(t("settings.privacySupport", "en")).toMatch(/Support FAQ|privacy|Living Device/i);
    expect(t("confirm.resetCertShort", "en")).toMatch(/Living Device/i);
    expect(t("confirm.resetCertShort", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    const enExam = en.exam;
    expect(enExam).toBeDefined();
    expect(enExam!.a).toMatch(/Living Device/i);
    expect(enExam!.a).toMatch(/labs stay open|readiness/i);
    expect(enExam!.a).toMatch(/rebuild|delayed|spacing|weak domain/i);
    const ptExam = pt.exam;
    expect(ptExam).toBeDefined();
    expect(ptExam!.a).toMatch(/Dispositivo Vivo/i);
    const enMit = en.mit;
    expect(enMit).toBeDefined();
    expect(enMit!.a).toMatch(/Not MIT/i);
    expect(enMit!.a).toMatch(/Predict|Test structure|Make Chip/i);
    const ptMit = pt.mit;
    expect(ptMit).toBeDefined();
    expect(ptMit!.a).toMatch(/Não/i);
    expect(ptMit!.a).toMatch(/Prever|Testar estrutura|Make Chip/i);
  });
});
