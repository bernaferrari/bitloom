
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("select/export status i18n", () => {
  it("selection prompts and export statuses use t()", () => {

    expect(t("status.selectPartFirst", "pt-BR")).toMatch(/Selecione/);
    expect(t("status.ungrouped", "pt-BR")).toMatch(/Desagrupado/);
  });
});
