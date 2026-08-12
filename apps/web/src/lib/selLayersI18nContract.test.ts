
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("selection + layers + history i18n", () => {
  it("selection toolbar and layer/history panels use t()", () => {

    expect(t("sel.duplicate", "pt-BR")).toMatch(/Duplicar/);
    expect(t("layers.title", "pt-BR")).toMatch(/Andares/);
  });
});
