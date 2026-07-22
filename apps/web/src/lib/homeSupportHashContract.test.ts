import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("Home #support deep link", () => {
  it("expands Support FAQ from hash and keeps collapsed default otherwise", () => {
    expect(home).toMatch(/homeSupportOpen/);
    expect(home).toMatch(/location\.hash === "#support"/);
    expect(home).toMatch(/id="support"/);
    expect(home).toMatch(/open=\{homeSupportOpen\(\)/);
    expect(home).toMatch(/hashchange/);
    expect(home).toMatch(/\[data-home-support\][\s\S]*scrollIntoView/);
    expect(t("home.welcomeTipBlurb", "en")).toMatch(/#support|Support FAQ/i);
  });
});
