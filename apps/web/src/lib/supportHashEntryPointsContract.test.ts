import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

const faq = readFileSync(join(here, "../../../../apps/desktop/steam/SUPPORT_FAQ.md"), "utf8");
const ship = readFileSync(join(here, "../../../../apps/desktop/steam/SHIP_CHECKLIST.md"), "utf8");
const stranger = readFileSync(join(here, "../../../../apps/desktop/steam/STRANGER_PANEL.md"), "utf8");

describe("exam/quiz/analytics/project entry points use /#support", () => {
  it("routes distressed players to expanded Home Support FAQ", () => {

    expect(t("quiz.supportTipLink", "en")).toMatch(/Support FAQ|Home/i);
    expect(t("quiz.supportTipBlurb", "en")).toMatch(/#support/);
    expect(t("exam.resultFailBlurb", "en")).toMatch(/#support/);
    expect(faq).toMatch(/#support/);
    expect(ship).toMatch(/#support/);
    expect(stranger).toMatch(/#support/);
  });
});
