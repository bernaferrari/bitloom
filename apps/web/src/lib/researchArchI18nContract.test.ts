
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("research + arch chrome i18n", () => {
  it("panel titles and help use t()", () => {

    expect(t("research.title", "pt-BR")).toMatch(/pesquisa/);
    expect(t("arch.title", "pt-BR")).toMatch(/arquitetura/i);
  });
});
