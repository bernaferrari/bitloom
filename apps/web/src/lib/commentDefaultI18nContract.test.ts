import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("comment default i18n", () => {
  it("new comment placeholder is localized", () => {
    expect(app).toMatch(/comment\.newDefault/);
    expect(app).not.toMatch(/\|\| "New comment"/);
    expect(t("comment.newDefault", "pt-BR")).toMatch(/coment/i);
  });
});
