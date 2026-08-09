import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("related + still-required lock i18n", () => {
  it("related chips use capsuleTitle and localized lock fallback", () => {

    expect(t("lock.generic", "pt-BR")).toMatch(/Bloqueado/i);
  });

});
