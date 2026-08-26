import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("code block status i18n", () => {
  it("resolves code error and I/O summary without a bare Code: prefix requirement", () => {
    expect(t("status.codeError", "en")).toMatch(/^Code/);
    expect(t("status.codeError", "en")).toMatch(/Living Device|Dispositivo Vivo/);
    expect(t("status.codeError", "pt-BR")).toMatch(/C/);
    expect(t("status.codeIoSummary", "en")).not.toBe("status.codeIoSummary");
    expect(t("status.codeIoSummary", "pt-BR")).toMatch(/in \/|out|Dispositivo Vivo/);
  });
});
