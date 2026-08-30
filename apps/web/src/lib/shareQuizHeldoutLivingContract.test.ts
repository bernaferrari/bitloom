import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("share import classes + held-out quiz name board", () => {
  it("Logisim class chips and held-out title are not bare stubs", () => {
    expect(t("share.classExact", "en")).toMatch(/Living Device|exact/i);
    expect(t("share.classEquivalent", "en")).toMatch(/Living Device|equivalent/i);
    expect(t("share.classApproximated", "en")).toMatch(/Living Device|approximated/i);
    expect(t("share.classOpaque", "en")).toMatch(/Living Device|opaque/i);
    expect(t("share.classUnsupported", "en")).toMatch(/Living Device|unsupported/i);
    expect(t("share.classSummary", "en")).toMatch(/Living Device|summary/i);
    expect(t("share.placeCount", "en")).toMatch(/Living Device|place/i);
    expect(t("quiz.heldoutTitle", "en")).toBe("Independent review");
    expect(t("quiz.foundry", "en")).toMatch(/board|Signal Foundry/i);
    expect(t("share.classUnsupported", "pt-BR")).toMatch(/Dispositivo Vivo|incompatível/i);
    expect(t("quiz.heldoutTitle", "pt-BR")).toBe("Revisão independente");
    // honesty: unsupported never silent-dropped
    expect(t("share.classUnsupported", "en").toLowerCase()).toMatch(
      /silent|nothing|drop|unsupported/,
    );
  });
});
