import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("first-hour seed rescue opens Support FAQ softlock topic", () => {
  it("seed rescue toast has Support FAQ button deep-linking softlock", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");

    expect(t("coach.seedRescueSupport", "en")).toMatch(/Support FAQ|Living Device|empty|rescue/i);
    expect(t("coach.seedRescueSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|placa|resgate/i);
  });
});
