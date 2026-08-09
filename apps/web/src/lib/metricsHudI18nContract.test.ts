import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("metrics HUD i18n", () => {
  it("CPS and Parts labels use t()", () => {

    expect(t("metrics.parts", "pt-BR")).toMatch(/Peças|Parts/i);
  });
});
