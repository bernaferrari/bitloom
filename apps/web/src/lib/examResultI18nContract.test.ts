import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("exam result chrome i18n", () => {
  it("PASS/NOT YET, weak domains, readiness badge use t()", () => {
    expect(panel).toMatch(/quiz\.passBadge/);
    expect(panel).toMatch(/quiz\.notYetBadge/);
    expect(panel).toMatch(/quiz\.weakDomains/);
    expect(panel).toMatch(/quiz\.readinessBadgeSaved/);
    expect(panel).toMatch(/quiz\.overallNeed/);
    expect(panel).not.toMatch(/Weak domains:/);
    expect(t("quiz.notYetBadge", "pt-BR")).toMatch(/AINDA|NOT/i);
    expect(t("quiz.weakDomains", "pt-BR")).toMatch(/fracos|Weak/i);
    expect(t("quiz.readinessBadgeSaved", "pt-BR")).toMatch(/prontidão|Readiness|selo/i);
  });
});
