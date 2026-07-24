import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("share import classes + held-out quiz name Living Device", () => {
  it("Logisim class chips and held-out title are not bare stubs", () => {
    expect(t("share.classExact", "en")).toMatch(/Living Device/i);
    expect(t("share.classEquivalent", "en")).toMatch(/Living Device/i);
    expect(t("share.classApproximated", "en")).toMatch(/Living Device/i);
    expect(t("share.classOpaque", "en")).toMatch(/Living Device/i);
    expect(t("share.classUnsupported", "en")).toMatch(/Living Device/i);
    expect(t("share.classSummary", "en")).toMatch(/Living Device/i);
    expect(t("share.placeCount", "en")).toMatch(/Living Device/i);
    expect(t("quiz.heldoutTitle", "en")).toMatch(/Living Device/i);
    expect(t("quiz.foundry", "en")).toMatch(/Living Device|Signal Foundry/i);
    expect(t("share.classUnsupported", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("quiz.heldoutTitle", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    // honesty: unsupported never silent-dropped
    expect(t("share.classUnsupported", "en").toLowerCase()).toMatch(/silent|nothing|drop|unsupported/);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    const share = readFileSync(join(root, "editor/ShareCard.tsx"), "utf8");
    const quiz = readFileSync(join(root, "pages/QuizPage.tsx"), "utf8");
    expect(share).toMatch(/share\.classExact|share\.classUnsupported/);
    expect(quiz).toMatch(/quiz\.heldoutTitle/);
  });
});
