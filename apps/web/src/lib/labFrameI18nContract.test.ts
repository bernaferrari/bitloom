import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("lab frame chrome i18n", () => {
  it("uses calm lab-frame label instead of bare Scaffold jargon", () => {
    expect(t("status.scaffoldLabel", "en")).toMatch(/Lab frame/i);
    expect(t("status.scaffoldLabel", "pt-BR")).toMatch(/Esqueleto/i);
    expect(t("status.scaffoldPaused", "en")).toMatch(/Lab frame/i);
    expect(t("status.scaffoldPaused", "pt-BR")).toMatch(/Esqueleto/i);
  });
});
