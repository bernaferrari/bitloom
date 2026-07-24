import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("fail toast opens Support FAQ for Living Device recovery", () => {
  it("fail recovery has Support FAQ button with topic scroll targets", () => {
    expect(supportFaqCoverageIds()).toEqual(expect.arrayContaining(["softlock", "testStructure"]));
    expect(app).toMatch(/data-fail-support-faq/);
    expect(app).toMatch(/fail\.supportFaq/);
    expect(app).toMatch(/data-support-faq=\"\$\{topic\}\"|data-support-faq=\{\`\$\{topic\}\`\}|support-faq=\"\$\{topic\}/);
    expect(app).toMatch(/testStructure/);
    expect(app).toMatch(/softlock/);
    expect(t("fail.supportFaq", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("fail.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
  });
});
