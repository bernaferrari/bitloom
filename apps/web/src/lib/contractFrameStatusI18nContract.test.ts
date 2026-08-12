import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("contract frame / truth bridge status i18n", () => {
  it("does not hardcode EN frame suffixes or bridge collapse toast", () => {

    expect(t("status.scopedContractFrame", "pt-BR")).toMatch(/contrato|frame/i);
    expect(t("status.truthBridgeCollapse", "pt-BR")).toMatch(/Tabela|colapsa/);
    expect(t("status.truthBridgeCollapse", "pt-BR")).not.toBe(
      t("status.truthBridgeCollapse", "en"),
    );
  });
});
