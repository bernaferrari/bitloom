
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("place-first + testing status i18n", () => {
  it("Place-first and testing… statuses use t()", () => {

    expect(t("status.placeFirst", "pt-BR").replace("{what}", "NOT")).toMatch(/Coloque NOT/);
    expect(t("status.testing", "pt-BR").replace("{what}", "MUX")).toMatch(/testando/);
  });
});
