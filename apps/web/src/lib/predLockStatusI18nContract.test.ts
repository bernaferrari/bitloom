import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("prediction lock status i18n", () => {
  it("looks-right vs compare statuses use t()", () => {
    expect(t("status.predLockedOk", "pt-BR")).toMatch(/Previsão|travada|Rode/i);
    expect(t("status.predLockedCompare", "pt-BR")).toMatch(/compare|máquina/i);
  });
});
