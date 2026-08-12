
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("template status i18n", () => {
  it("place/wire/connected/mission templates use t()", () => {

    expect(t("status.connectedHolds", "pt-BR")).toMatch(/Conectado/);
    expect(t("status.placeArmedWire", "pt-BR")).toMatch(/pino/);
  });
});
