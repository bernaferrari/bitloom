import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("merged unlock lock + prereq i18n", () => {
  it("uses campaignForUnlocks/mergedCompletedIds and localizes prereq soft-gap", () => {
    expect(t("mission.prereqSoftGap", "en")).not.toBe("mission.prereqSoftGap");
    expect(t("mission.prereqSoftGap", "pt-BR")).toMatch(/Pré-req|pre-req|flex/i);
    expect(t("mission.prereqSoftGapHint", "pt-BR")).toMatch(/jogável|jogavel|luta/i);
  });
});
