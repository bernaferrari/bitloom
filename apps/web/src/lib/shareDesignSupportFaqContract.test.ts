import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("Share card + design empty self-serve Support FAQ on Living Device", () => {
  it("share progress FAQ via cs:open-support; design empty softlock FAQ; board labels name Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(supportFaqCoverageIds()).toContain("softlock");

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
