import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const share = readFileSync(join(root, "apps/web/src/editor/ShareCard.tsx"), "utf8");

describe("Logisim import + thin FAQ depth on Living Device", () => {
  it("deep-links hierarchy/softlock from import help/error and thickens residual FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(share).toMatch(/data-logisim-import-support-faq/);
    expect(share).toMatch(/data-logisim-import-error-support-faq/);
    expect(share).toMatch(/share\.logisimSupport/);
    expect(share).toMatch(/cs:open-support/);
    expect(t("share.logisimSupport", "en")).toMatch(/Support FAQ|Logisim|Living Device/i);
    expect(t("share.logisimSupport", "pt-BR")).toMatch(/FAQ de Suporte|Logisim|Dispositivo Vivo/i);
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    expect(en.progress).toBeDefined();
    expect(en.progress!.a).toMatch(/Living Device/i);
    expect(en.progress!.a).toMatch(/backup|softlock|export/i);
    expect(pt.progress).toBeDefined();
    expect(pt.progress!.a).toMatch(/Dispositivo Vivo/i);
    expect(en.crash).toBeDefined();
    expect(en.crash!.a).toMatch(/Living Device/i);
    expect(en.crash!.a.length).toBeGreaterThan(170);
    expect(en.pathChoice).toBeDefined();
    expect(en.pathChoice!.a).toMatch(/Living Device/i);
    expect(en.achievements).toBeDefined();
    expect(en.achievements!.a).toMatch(/mastery|loot|backup/i);
    expect(en.language).toBeDefined();
    expect(en.language!.a).toMatch(/Português|pt-BR|locale|progress/i);
    expect(pt.language).toBeDefined();
    expect(pt.language!.a).toMatch(/Português|progresso/i);
  });
});
