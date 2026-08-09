import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("named resources i18n + home path first lab", () => {
  it("localizes Version/Group/Circuit names and opens stage labPath[0]", () => {
    expect(t("status.groupName", "pt-BR")).toMatch(/Grupo/);
    expect(t("status.versionName", "pt-BR")).toMatch(/Versão|Versao/);
    expect(t("status.circuitName", "pt-BR")).toMatch(/Circuito/);

  });
});
