import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("path unlock toast self-serves Support FAQ pathChoice", () => {
  it("enables pointer events and deep-links pathChoice on Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");
    expect(app).toMatch(/data-next-unlock-support-faq/);
    expect(app).toMatch(/toast\.nextUnlockSupport/);
    expect(app).toMatch(/data-support-faq=\"pathChoice\"/);
    expect(app).toMatch(/data-next-unlock[\s\S]{0,200}pointer-events-auto/);
    expect(t("toast.nextUnlockSupport", "en")).toMatch(/Support FAQ|path|Living Device/i);
    expect(t("toast.nextUnlockSupport", "pt-BR")).toMatch(/FAQ de Suporte|caminho|Dispositivo Vivo/i);
    expect(t("toast.unlockedPath", "en")).toMatch(/Living Device|Path|unlock/i);
    expect(t("toast.unlockedPath", "pt-BR")).toMatch(/Dispositivo Vivo|caminho|desbloque/i);
  });
});
