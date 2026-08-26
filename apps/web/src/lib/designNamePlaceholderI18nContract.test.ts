import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("design name placeholder + typeId aria", () => {
  it("does not reuse layer placeholder for part labels", () => {
    expect(t("design.namePlaceholder", "en")).not.toBe("design.namePlaceholder");
    expect(t("design.namePlaceholder", "pt-BR")).toMatch(/peça|peca|Nome/i);
    expect(t("design.namePlaceholder", "pt-BR")).not.toMatch(/camada/i);
    expect(t("insp.typeIdAria", "pt-BR")).toMatch(/tipo|\{id\}|\{name\}/i);
  });
});
