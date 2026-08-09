import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("code panel export i18n", () => {
  it("full circuit export uses t()", () => {

    expect(t("status.fullCircuitExport", "pt-BR")).toMatch(/Exportar|circuito/i);
  });

});
