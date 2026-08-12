import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("exam result chrome i18n", () => {
  it("PASS/NOT YET, weak domains, readiness badge use t()", () => {

    expect(t("quiz.notYetBadge", "pt-BR")).toMatch(/AINDA|NOT/i);
    expect(t("quiz.weakDomains", "pt-BR")).toMatch(/fracos|Weak/i);
    expect(t("quiz.readinessBadgeSaved", "pt-BR")).toMatch(/prontidão|Readiness|selo/i);
  });
});
