import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("palette family i18n", () => {
  it("labels other/plexers and avoids raw id fallback", () => {

     // in order
    expect(t("palette.other", "pt-BR")).toMatch(/Outros/i);
    expect(t("palette.plexers", "pt-BR").toLowerCase()).toMatch(/plexer|seletor/);
    expect(t("palette.plexers", "pt-BR")).not.toBe("Plexers");
    expect(t("palette.gates", "pt-BR")).toMatch(/Portas/i);
  });
});
