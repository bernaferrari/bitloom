import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("post-cert path handoff Support FAQ + HDL honesty Living Device", () => {
  it("deep-links pathChoice and honesty title names Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");
    expect(app).toMatch(/data-path-handoff-support-faq/);
    expect(app).toMatch(/path\.handoffSupport/);
    expect(app).toMatch(/data-support-faq=\"pathChoice\"/);
    expect(app).toMatch(/data-path-handoff/);
    expect(app).toMatch(/data-optional-exam/);
    expect(t("path.handoffSupport", "en")).toMatch(/Support FAQ|path|Living Device|cert/i);
    expect(t("path.handoffSupport", "pt-BR")).toMatch(/FAQ de Suporte|caminho|Dispositivo Vivo|cert/i);
    expect(t("rep.honestyTitle", "en")).toMatch(/Living Device|HDL|honest/i);
    expect(t("rep.honestyTitle", "pt-BR")).toMatch(/Dispositivo Vivo|HDL|honest/i);
  });
});
