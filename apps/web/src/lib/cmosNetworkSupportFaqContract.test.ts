import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("CMOS teaching schematic self-serves Support FAQ", () => {
  it("deep-links hierarchy from network tip", () => {

    expect(t("cmos.networkSupport", "en")).toMatch(/Support FAQ|CMOS|Living Device/i);
    expect(t("cmos.networkSupport", "pt-BR")).toMatch(/FAQ de Suporte|CMOS|Dispositivo Vivo/i);
    expect(t("cmos.networkTip", "en")).toMatch(/Living Device|VDD|nMOS/i);
  });
});
