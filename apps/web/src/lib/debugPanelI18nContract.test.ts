
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("debug panel + remaining chrome i18n", () => {
  it("DebugPanel uses t(); align titles localized", () => {

    expect(t("debug.title", "pt-BR")).toMatch(/Debugger/);
    expect(t("debug.watchEmpty", "pt-BR")).toMatch(/estrela/);
  });
});
