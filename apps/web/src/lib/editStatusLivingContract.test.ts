import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("edit/export status chrome names Living Device", () => {
  it("copy/fit/stack/export/sim settle are not bare stubs", () => {
    expect(t("status.copied", "en")).toMatch(/Living Device/i);
    expect(t("status.fitToView", "en")).toMatch(/Living Device/i);
    expect(t("status.centered", "en")).toMatch(/Living Device/i);
    expect(t("status.broughtFront", "en")).toMatch(/Living Device/i);
    expect(t("status.sentBack", "en")).toMatch(/Living Device/i);
    expect(t("status.commentAdded", "en")).toMatch(/Living Device/i);
    expect(t("status.blifCopied", "en")).toMatch(/Living Device/i);
    expect(t("status.editProperties", "en")).toMatch(/Living Device/i);
    expect(t("status.grouped", "en")).toMatch(/Living Device/i);
    expect(t("status.noCircuit", "en")).toMatch(/Living Device/i);
    expect(t("status.noStacked", "en")).toMatch(/Living Device/i);
    expect(t("status.partsCopied", "en")).toMatch(/Living Device/i);
    expect(t("status.moduleName", "en")).toMatch(/Living Device/i);
    expect(t("status.buttonDown", "en")).toMatch(/Living Device/i);
    expect(t("status.buttonUp", "en")).toMatch(/Living Device/i);
    expect(t("status.settledDeltas", "en")).toMatch(/Living Device/i);
    expect(t("status.needLabels", "en")).toMatch(/Living Device/i);
    expect(t("status.copied", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.noCircuit", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.settledDeltas", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
