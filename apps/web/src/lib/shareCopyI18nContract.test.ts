import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("share/copy chrome i18n", () => {
  it("resolves copy actions and share format chips", () => {
    for (const key of [
      "common.copy",
      "status.partsCopied",
      "share.fmtTxt",
      "share.fmtJson",
    ] as const) {
      expect(t(key, "en")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(key);
    }
    expect(t("common.copy", "pt-BR")).toContain("Copiar");
    expect(t("status.partsCopied", "pt-BR")).toContain("Copiou {n} partes");
  });
});
