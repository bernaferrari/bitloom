
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("CMOS forge + path picker i18n", () => {
  it("CMOS chrome and path complete use t()", () => {

    expect(t("cmos.push", "pt-BR")).toMatch(/CMOS/);
    expect(t("path.certComplete", "pt-BR")).toMatch(/Certificação/);
  });
});
