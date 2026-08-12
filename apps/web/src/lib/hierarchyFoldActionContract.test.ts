import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("hierarchy fold action", () => {

  it("default sealed chip name is localized Make Chip chrome", () => {

    expect(t("status.moduleName", "en")).toMatch(/Chip/i);
    expect(t("status.moduleName", "pt-BR")).toMatch(/Chip/i);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
  });
});
