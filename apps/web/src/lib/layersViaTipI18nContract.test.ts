import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("layers via tip i18n", () => {
  it("localizes multi-floor via tip", () => {

    expect(t("layers.viaTipBefore", "pt-BR")).toMatch(/Dica/i);
    expect(t("layers.viaTipMid", "pt-BR")).toMatch(/andares|redes/i);
    expect(t("layers.viaTipKeys", "pt-BR")).toMatch(/ciclam|andares/i);
  });
});
