import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("seed/module status i18n", () => {

  it("pt-BR seed strings teach rebuild", () => {
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Seed|restaurado|remonte/i);
    expect(t("status.hierarchyFoldHint", "pt-BR")).toMatch(/Make Chip|hierarquia|recorte/i);
    expect(t("status.ready", "pt-BR")).toMatch(/Pronto/);
  });
});
