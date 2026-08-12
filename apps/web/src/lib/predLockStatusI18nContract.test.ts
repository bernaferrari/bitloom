
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("prediction lock status i18n", () => {
  it("looks-right vs compare statuses use t()", () => {

    expect(t("status.predLockedOk", "pt-BR")).toMatch(/Previsão|travada|Rode/i);
    expect(t("status.predLockedCompare", "pt-BR")).toMatch(/compare|máquina/i);
  });
});
