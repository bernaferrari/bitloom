import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("path-choice + prereq soft-gap self-serve Support FAQ", () => {
  it("deep-links pathChoice/progress and versions diff names Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(app).toMatch(/data-path-choice-support-faq/);
    expect(app).toMatch(/path\.choiceSupport/);
    expect(app).toMatch(/data-support-faq=\"pathChoice\"/);
    expect(app).toMatch(/data-prereq-support-faq/);
    expect(app).toMatch(/mission\.prereqSupport/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(t("path.choiceSupport", "en")).toMatch(/Support FAQ|path|Living Device/i);
    expect(t("path.choiceSupport", "pt-BR")).toMatch(/FAQ de Suporte|caminho|Dispositivo Vivo/i);
    expect(t("mission.prereqSupport", "en")).toMatch(/Support FAQ|prereq|Living Device/i);
    expect(t("mission.prereqSupport", "pt-BR")).toMatch(/FAQ de Suporte|pré-req|Dispositivo Vivo/i);
    expect(t("versions.diffSummary", "en")).toMatch(/Living Device/i);
    expect(t("versions.diffSummary", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
