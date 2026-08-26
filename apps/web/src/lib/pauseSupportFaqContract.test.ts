import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pause Support FAQ + deck software-backed map", () => {
  it("pause exposes Support FAQ separate from Settings", () => {
    expect(t("pause.supportFaq", "en")).toMatch(/Support FAQ|softlock|MIT/i);
    expect(t("pause.supportFaq", "pt-BR")).toMatch(/Suporte|trava|MIT/i);
    expect(t("status.openSupportFaq", "en")).toMatch(/Support FAQ|Living Device/i);
  });
});
