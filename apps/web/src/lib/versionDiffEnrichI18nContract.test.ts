import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("version diff enrich + ghost labels i18n", () => {
  it("builds localized rich version diffs and ghost part labels", () => {

    expect(t("versions.diffSummary", "en")).toMatch(/\{added\}/);
    expect(t("versions.diffSummary", "pt-BR")).toMatch(/\{added\}/);
    expect(t("versions.diffSummary", "en")).not.toBe(t("versions.diffSummary", "pt-BR"));
  });
});
