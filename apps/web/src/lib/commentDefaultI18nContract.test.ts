import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("comment default i18n", () => {
  it("new comment placeholder is localized", () => {

    expect(t("comment.newDefault", "pt-BR")).toMatch(/coment/i);
  });
});
