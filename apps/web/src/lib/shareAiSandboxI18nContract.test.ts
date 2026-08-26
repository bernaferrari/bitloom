import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("share/AI/sandbox chrome i18n", () => {
  it("sandbox, Logisim import, AI proposal chrome use t()", () => {
    expect(t("share.aiTypedTools", "pt-BR")).toMatch(/proposta|JSON/i);
    expect(t("share.sandboxMode", "pt-BR")).toMatch(/área livre|sandbox|monte/i);
  });
});
