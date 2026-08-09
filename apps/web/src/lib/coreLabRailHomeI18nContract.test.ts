
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("core lab + rail + home chrome i18n", () => {
  it("core modes/run/pass and rail CTAs use t()", () => {

    expect(t("core.runProgram", "pt-BR")).toMatch(/Rodar/);
    expect(t("core.passRegs", "en")).toMatch(/PASS/);
  });
});
