import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("stuck toast i18n", () => {
  it("stuck rescue chrome uses t()", () => {

    expect(t("stuck.kicker", "pt-BR")).toMatch(/Travado/);
    expect(t("stuck.restoreSeed", "pt-BR")).toMatch(/Restaurar/);
  });
});
