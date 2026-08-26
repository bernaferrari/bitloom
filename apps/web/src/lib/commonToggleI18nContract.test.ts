import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("common on/off/note i18n", () => {
  it("resolves locked toggle and note labels in EN and pt-BR", () => {
    expect(t("common.on", "en")).not.toBe("common.on");
    expect(t("common.off", "en")).not.toBe("common.off");
    expect(t("common.note", "en")).not.toBe("common.note");
    expect(t("common.on", "pt-BR")).toBe("Ligado");
    expect(t("common.off", "pt-BR")).toBe("Desligado");
    expect(t("common.note", "pt-BR")).not.toBe(t("common.note", "en"));
  });
});
