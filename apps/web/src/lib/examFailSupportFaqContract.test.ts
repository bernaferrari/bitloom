import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

describe("exam fail tip points at Support FAQ", () => {
  it("keeps fail-as-map copy and Support/Home rescue", () => {

    const en = t("exam.resultFailBlurb", "en");
    const pt = t("exam.resultFailBlurb", "pt-BR");
    expect(en).toMatch(/Support FAQ|Home/i);
    expect(en.toLowerCase()).toMatch(/repair|map|retry/);
    expect(pt).toMatch(/Suporte|Início/i);
    expect(pt).not.toBe(en);
  });
});
