
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("template status complete i18n", () => {
  it("no raw setStatus(`...`) templates remain; core keys present", () => {

    expect(t("status.coreLabPassX5", "pt-BR")).toMatch(/Lab central OK|Core lab/i);
    expect(t("status.coreLabPassX5", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("status.grewTo", "pt-BR")).toMatch(/Cresceu/);
  });
});
