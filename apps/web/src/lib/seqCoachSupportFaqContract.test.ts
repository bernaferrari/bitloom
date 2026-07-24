import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("seq coach localizes title + Support FAQ softlock", () => {
  it("drops bare Seq coach EN and deep-links Living Device FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(app).not.toMatch(/>Seq coach · \{/);
    expect(app).toMatch(/status\.seqCoachTitle/);
    expect(app).toMatch(/data-seq-coach-support-faq/);
    expect(app).toMatch(/status\.seqCoachSupport/);
    expect(app).toMatch(/data-support-faq=\"softlock\"/);
    expect(t("status.seqCoachTitle", "en")).toMatch(/Seq coach|Living Device|\{level\}/i);
    expect(t("status.seqCoachTitle", "pt-BR")).toMatch(/Coach seq|Dispositivo Vivo|\{level\}/i);
    expect(t("status.seqCoachSupport", "en")).toMatch(/Support FAQ|Living Device|edge/i);
    expect(t("status.seqCoachSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|borda/i);
    expect(t("seq.tip", "en")).toMatch(/Living Device/i);
    expect(t("seq.tip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
