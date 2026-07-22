import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("stage clear toast i18n", () => {
  it("stage toast uses localized templates + stageCopy titles", () => {
    expect(app).toMatch(/toast\.stageClearedNext/);
    expect(app).toMatch(/toast\.stageClearedSpine/);
    expect(app).toMatch(/toast\.stageOpens/);
    expect(app).toMatch(/stageCopy\(ev\.cleared\.id, localeId\(\)/);
    expect(app).not.toMatch(/Stage \$\{ev\.cleared\.index\}/);
    expect(app).not.toMatch(/opens \$\{ev\.unlockedTitles/);
    expect(t("toast.stageClearedNext", "pt-BR")).toMatch(/Estágio|concluído/);
    expect(t("toast.stageStart", "pt-BR")).toMatch(/Começar|Iniciar/i);
  });

  it("stage toast go CTA is localized", () => {
    expect(app).toMatch(/data-stage-toast-go/);
    expect(app).toMatch(/toast\.stageStart/);
  });
});
