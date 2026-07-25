import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const debug = readFileSync(join(root, "apps/web/src/editor/DebugPanel.tsx"), "utf8");

describe("Debug Why panel self-serves Support FAQ on Living Device", () => {
  it("teaches X/Z drivers and deep-links testStructure", () => {
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(debug).toMatch(/data-debug-tip/);
    expect(debug).toMatch(/data-debug-support-faq/);
    expect(debug).toMatch(/debug\.supportFaq/);
    expect(debug).toMatch(/cs:open-support/);
    expect(debug).toMatch(/topic:\s*"testStructure"/);
    expect(t("debug.tip", "en")).toMatch(/Living Device|Why|X|Z/i);
    expect(t("debug.tip", "pt-BR")).toMatch(/Dispositivo Vivo|por quê|X|Z/i);
    expect(t("debug.supportFaq", "en")).toMatch(/Support FAQ|Why|Living Device/i);
    expect(t("debug.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Why|Dispositivo Vivo/i);
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!;
    expect(mit.a).toMatch(/Not MIT/i);
    expect(mit.a).toMatch(/Predict|Test structure|Make Chip|Why/i);
  });
});
