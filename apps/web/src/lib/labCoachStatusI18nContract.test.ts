import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("lab coach interactive status i18n", () => {
  it("counter/LUT/capture/voltage status use t keys", () => {

    expect(t("coach.counterSnap", "pt-BR")).toMatch(/Contador/);
    expect(t("coach.capturedQ", "pt-BR")).toMatch(/capturado/i);
  });

});
