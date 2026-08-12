import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("delayed locked panel i18n", () => {
  it("spacing blurb and remaining countdown use t()", () => {

    expect(t("quiz.delayedSpacing", "pt-BR")).toMatch(/MIT|espaçamento|held-out|12/i);
    expect(t("quiz.delayedRemaining", "pt-BR")).toMatch(/restantes|\{time\}/);
  });
});
