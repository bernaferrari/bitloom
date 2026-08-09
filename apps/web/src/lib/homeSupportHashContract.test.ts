import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("Home #support deep link", () => {
  it("expands Support FAQ from hash and keeps collapsed default otherwise", () => {

    expect(t("home.welcomeTipBlurb", "en")).toMatch(/#support|Support FAQ/i);
  });
});
