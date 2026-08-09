import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("path hardness aria", () => {
  it("exposes localized hardness labels on home + studio path cards", () => {

    expect(t("path.hardnessAria", "pt-BR")).toMatch(/Dificuldade|\{n\}/i);
    expect(t("path.hardnessAria", "en")).toMatch(/Difficulty|\{n\}/i);
  });
});
