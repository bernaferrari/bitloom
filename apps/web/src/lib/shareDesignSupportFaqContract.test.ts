import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");
const share = readFileSync(join(root, "apps/web/src/editor/ShareCard.tsx"), "utf8");

describe("Share card + design empty self-serve Support FAQ on Living Device", () => {
  it("share progress FAQ via cs:open-support; design empty softlock FAQ; board labels name Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(share).toMatch(/data-share-support-faq/);
    expect(share).toMatch(/share\.supportFaq/);
    expect(share).toMatch(/cs:open-support/);
    expect(share).toMatch(/topic:\s*"progress"/);
    expect(app).toMatch(/data-design-support-faq/);
    expect(app).toMatch(/empty\.designSupport/);
    expect(app).toMatch(/data-support-faq=\"softlock\"/);
    expect(t("share.supportFaq", "en")).toMatch(/Support FAQ|share|Living Device/i);
    expect(t("share.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|compartilh|Dispositivo Vivo/i);
    expect(t("empty.designSupport", "en")).toMatch(/Support FAQ|design|Living Device/i);
    expect(t("empty.designSupport", "pt-BR")).toMatch(/FAQ de Suporte|desenho|Dispositivo Vivo/i);
    expect(t("board.title", "en")).toMatch(/Living Device/i);
    expect(t("board.parts", "en")).toMatch(/Living Device/i);
    expect(t("board.wires", "en")).toMatch(/Living Device/i);
    expect(t("board.title", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
