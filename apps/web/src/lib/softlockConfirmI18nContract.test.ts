
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("softlock confirm + honesty chrome i18n", () => {
  it("reset confirms and share honesty lines use t()", () => {

    expect(t("confirm.resetCertDevice", "pt-BR")).toMatch(/Zerar|dispositivo/);
    expect(t("share.logisimSecure", "pt-BR")).toMatch(/preservadas|silêncio/);
  });
});
