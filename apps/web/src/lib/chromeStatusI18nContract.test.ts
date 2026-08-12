
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("chrome status i18n batch", () => {
  it("common chrome statuses use t()", () => {

    expect(t("status.grouped", "pt-BR")).toMatch(/Agrupado/);
    expect(t("status.keyboardHelp", "pt-BR")).toMatch(/teclado/);
  });
});
