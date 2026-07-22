
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const cmos = readFileSync(join(here, "../editor/CmosForgePanel.tsx"), "utf8");
const path = readFileSync(join(here, "../editor/PathPicker.tsx"), "utf8");

describe("CMOS forge + path picker i18n", () => {
  it("CMOS chrome and path complete use t()", () => {
    expect(cmos).toMatch(/cmos\.push/);
    expect(cmos).toMatch(/cmos\.stimulus/);
    expect(cmos).toMatch(/cmos\.pmos/);
    expect(path).toMatch(/path\.certComplete|path\.choose/);
    expect(t("cmos.push", "pt-BR")).toMatch(/CMOS/);
    expect(t("path.certComplete", "pt-BR")).toMatch(/Certificação/);
  });
});
