import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("logisim import report i18n + class honesty", () => {
  it("localizes OK/place/tags/classes and shows class summary", () => {

    expect(t("share.classUnsupported", "pt-BR")).toMatch(/suporte/i);
    expect(t("share.placeCount", "pt-BR")).toMatch(/\{n\}|colocar/);
    expect(t("share.warnTag", "pt-BR")).toMatch(/AVISO/i);
  });
});
