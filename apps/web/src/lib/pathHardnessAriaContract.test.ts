import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("path hardness aria", () => {
  it("exposes localized hardness labels on home + studio path cards", () => {
    expect(app).toMatch(/path\.hardnessAria/);
    expect(app).toMatch(/data-path-hardness=\{path\.hardness\}/);
    expect(home).toMatch(/path\.hardnessAria/);
    expect(home).toMatch(/data-path-hardness=\{path\.hardness\}/);
    expect(t("path.hardnessAria", "pt-BR")).toMatch(/Dificuldade|\{n\}/i);
    expect(t("path.hardnessAria", "en")).toMatch(/Difficulty|\{n\}/i);
  });
});
