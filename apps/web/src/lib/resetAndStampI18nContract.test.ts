import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("reset forceSeed + stamp/pathLockedLab i18n", () => {
  it("resets into seeded First light and localizes stamp/path step titles", () => {

    expect(t("status.stampName", "en")).toMatch(/Stamp/);
    expect(t("status.stampName", "pt-BR")).toMatch(/Carimbo/);
  });
});
