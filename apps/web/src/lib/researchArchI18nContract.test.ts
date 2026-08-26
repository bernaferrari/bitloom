import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("research + arch chrome i18n", () => {
  it("panel titles and help use t()", () => {
    expect(t("research.title", "pt-BR")).toMatch(/pesquisa/);
    expect(t("arch.title", "pt-BR")).toMatch(/arquitetura/i);
  });
});
