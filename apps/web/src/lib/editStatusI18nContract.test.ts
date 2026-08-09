
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("edit status chrome i18n", () => {
  it("common edit statuses and flip titles use t()", () => {

    expect(t("status.deleted", "pt-BR")).toMatch(/Apagado/);
    expect(t("status.fitToView", "pt-BR")).toMatch(/vista/);
  });
});
