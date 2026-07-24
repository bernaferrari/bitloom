import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("pause FAQ + exam retrieval name Living Device", () => {
  it("pause support and exam practice/delayed blurbs are not bare stubs", () => {
    expect(t("pause.supportFaq", "en")).toMatch(/Living Device/i);
    expect(t("pause.supportFaq", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("exam.tipPracticeBlurb", "en")).toMatch(/Living Device/i);
    expect(t("exam.delayedTipBlurb", "en")).toMatch(/Living Device/i);
    expect(t("exam.tipPracticeBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("exam.delayedTipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("home.delayedRetrieval", "en")).toMatch(/Living Device/i);
    expect(t("quiz.delayedTitle", "en")).toMatch(/Living Device/i);
    expect(t("settings.mute", "en")).toMatch(/Living Device/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/pause\.supportFaq/);
    expect(app).toMatch(/settings\.mute/);
  });
});
