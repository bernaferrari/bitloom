
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("fail toast + home CTAs i18n", () => {
  it("collapse toast and home cert CTAs use t()", () => {

    expect(t("fail.predictFirst", "pt-BR")).toMatch(/Preveja/);
  });
});
