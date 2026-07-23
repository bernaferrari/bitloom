import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const assess = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
const share = readFileSync(join(here, "../editor/ShareCard.tsx"), "utf8");

describe("quiz + share chrome names Living Device", () => {
  it("practice submit/weak and share export are not bare stubs", () => {
    expect(assess).toMatch(/quiz\.submit|quiz\.rowWeak|quiz\.practiceTitle/);
    expect(share).toMatch(/share\.quick|share\.copyCard|share\.export/);
    expect(t("quiz.practiceTitle", "en")).toMatch(/Living Device/i);
    expect(t("quiz.submit", "en")).toMatch(/Living Device/i);
    expect(t("quiz.rowOk", "en")).toMatch(/Living Device/i);
    expect(t("quiz.rowWeak", "en")).toMatch(/Living Device/i);
    expect(t("quiz.sessionComplete", "en")).toMatch(/Living Device/i);
    expect(t("quiz.reasoning", "en")).toMatch(/Living Device/i);
    expect(t("quiz.delayedTitle", "en")).toMatch(/Living Device/i);
    expect(t("share.quick", "en")).toMatch(/Living Device/i);
    expect(t("share.copyCard", "en")).toMatch(/Living Device/i);
    expect(t("share.copyRemix", "en")).toMatch(/Living Device/i);
    expect(t("share.copied", "en")).toMatch(/Living Device/i);
    expect(t("share.export", "en")).toMatch(/Living Device/i);
    expect(t("share.vhdl", "en")).toMatch(/Living Device/i);
    expect(t("share.scanning", "en")).toMatch(/Living Device/i);
    expect(t("quiz.submit", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("share.copyCard", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("quiz.rowWeak", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
