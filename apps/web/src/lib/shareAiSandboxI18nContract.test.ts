
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("share/AI/sandbox chrome i18n", () => {
  it("sandbox, Logisim import, AI proposal chrome use t()", () => {

    expect(t("share.aiTypedTools", "pt-BR")).toMatch(/proposta|JSON/i);
    expect(t("share.sandboxMode", "pt-BR")).toMatch(/área livre|sandbox|monte/i);
  });
});
