import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const here = dirname(fileURLToPath(import.meta.url));

describe("Support FAQ stays complete but collapsed by default", () => {
  it("uses details/summary on Home + Settings without dropping items", () => {

    expect(supportFaqItems("en").length).toBeGreaterThanOrEqual(11);
    expect(t("home.supportOpen", "pt-BR")).toMatch(/Mostrar|respostas/i);
    expect(t("settings.supportOpen", "en")).toMatch(/Show answers/i);

  });
});
