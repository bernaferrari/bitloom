import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("design name placeholder + typeId aria", () => {
  it("does not reuse layer placeholder for part labels", () => {

    expect(t("design.namePlaceholder", "pt-BR")).toMatch(/peça|peca|Nome/i);
    expect(t("design.namePlaceholder", "pt-BR")).not.toMatch(/camada/i);
    expect(t("insp.typeIdAria", "pt-BR")).toMatch(/tipo|\{id\}|\{name\}/i);
  });
});
