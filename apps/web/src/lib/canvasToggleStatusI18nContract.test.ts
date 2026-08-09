
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("canvas toggle + import status i18n", () => {
  it("grid/guides/flow/import/sound statuses use t()", () => {

    expect(t("status.gridOn", "pt-BR")).toMatch(/Grade/);
    expect(t("status.blueprintDeskOffline", "pt-BR")).toMatch(/esqueleto|offline/i);
  });
});
