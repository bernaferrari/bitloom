import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("fail toast opens Support FAQ for Living Device recovery", () => {
  it("fail recovery has Support FAQ button with topic scroll targets", () => {
    expect(supportFaqCoverageIds()).toEqual(expect.arrayContaining(["softlock", "testStructure"]));

    expect(t("fail.supportFaq", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("fail.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
  });
});
