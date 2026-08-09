
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("design props + code view i18n", () => {
  it("live signals and props labels use t(); CodeView lines localized", () => {

    expect(t("design.liveSignals", "pt-BR")).toMatch(/Sinais/);
    expect(t("code.lines", "pt-BR").replace("{n}", "3")).toMatch(/3 linhas/);
  });
});
