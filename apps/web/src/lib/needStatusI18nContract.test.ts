
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("need/nothing status i18n", () => {
  it("Need-label and Nothing-to statuses use t()", () => {

    expect(t("status.needLabels", "pt-BR").replace("{labels}", "A and Y")).toMatch(/Precisa/);
    expect(t("status.nothingTo", "pt-BR").replace("{action}", "copiar")).toMatch(/Nada para/);
  });
});
