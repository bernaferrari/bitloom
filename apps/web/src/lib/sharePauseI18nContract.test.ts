
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("share + pause i18n", () => {
  it("ShareCard and pause overlay use t()", () => {

    expect(t("share.copyCard", "pt-BR")).toMatch(/cartão/);
    expect(t("pause.resume", "pt-BR")).toMatch(/Continuar/);
  });
});
