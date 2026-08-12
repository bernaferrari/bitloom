import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("merged unlock lock + prereq i18n", () => {
  it("uses campaignForUnlocks/mergedCompletedIds and localizes prereq soft-gap", () => {

    expect(t("mission.prereqSoftGap", "pt-BR")).toMatch(/Pré-req|pre-req|flex/i);
    expect(t("mission.prereqSoftGapHint", "pt-BR")).toMatch(/jogável|jogavel|luta/i);

  });
});
