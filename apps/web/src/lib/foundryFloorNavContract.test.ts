import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("foundry floor nav honesty", () => {

  it("pt-BR foundry floor status teaches inventory", () => {
    expect(t("status.foundryFloorOpen", "pt-BR")).toMatch(/Foundry|inventário|carimbo/i);
  });
});
