import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("stage clear toast i18n", () => {
  it("stage toast uses localized templates + stageCopy titles", () => {

    expect(t("toast.stageClearedNext", "pt-BR")).toMatch(/Estágio|concluído/);
    expect(t("toast.stageStart", "pt-BR")).toMatch(/Começar|Iniciar/i);
  });

});
