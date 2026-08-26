import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stage clear toast i18n", () => {
  it("stage toast uses localized templates + stageCopy titles", () => {
    expect(t("toast.stageClearedNext", "pt-BR")).toMatch(/Estágio|concluído/);
    expect(t("toast.stageStart", "pt-BR")).toMatch(/Começar|Iniciar/i);
  });
});
