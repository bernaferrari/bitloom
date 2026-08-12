import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

describe("path picker enter CTA i18n", () => {
  it("localizes enter-path CTA and ISA skin footer under pt-BR", () => {
    expect(t("path.enterPath", "pt-BR")).toMatch(/entrar|caminho/i);
    expect(t("path.enterPath", "pt-BR")).not.toMatch(/Enter path/);
    expect(t("path.isaSkinLine", "pt-BR")).toMatch(/skin|ISA|racioc/i);
    expect(t("path.isaSkinLine", "pt-BR")).not.toMatch(/Harder paths keep/);
    expect(t("status.snapPin", "pt-BR")).toMatch(/encaixe|snap/i);

  });
});
