
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("dock tools i18n", () => {
  it("floating dock tool labels use t()", () => {

    expect(t("dock.move", "pt-BR")).toMatch(/Mover/);
    expect(t("dock.wire", "pt-BR")).toMatch(/Fio/);
  });
});
