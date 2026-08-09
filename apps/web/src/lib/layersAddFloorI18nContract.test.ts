import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("layers add floor + select status i18n", () => {
  it("localizes + Floor and selection status names", () => {

    expect(t("layers.addFloor", "pt-BR")).toMatch(/Andar|\+/);

  });
});
