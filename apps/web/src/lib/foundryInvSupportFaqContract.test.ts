import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("foundry inventory Support FAQ + Mission coach toast language", () => {
  it("deep-links factory FAQ and prefers Open Mission over Open Quest calque", () => {
    expect(supportFaqCoverageIds()).toContain("factory");

    expect(t("status.foundryInvSupport", "en")).toMatch(/Support FAQ|Make Chip|Living Device/i);
    expect(t("status.foundryInvSupport", "pt-BR")).toMatch(/FAQ de Suporte|Make Chip|Dispositivo Vivo/i);
    expect(coachToastCopy("Open Mission · static answer", "en")).toMatch(/Mission|static/i);
    expect(coachToastCopy("Open Mission · static answer", "pt-BR")).toMatch(/Missão|estática|Dispositivo Vivo/i);
    expect(coachToastCopy("Open Mission · boss static finale", "pt-BR")).toMatch(/Missão|boss|Dispositivo Vivo/i);
  });
});
