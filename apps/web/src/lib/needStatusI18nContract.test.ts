import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("need/nothing status i18n", () => {
  it("Need-label and Nothing-to statuses use t()", () => {
    expect(t("status.needLabels", "pt-BR").replace("{labels}", "A and Y")).toMatch(/Precisa/);
    expect(t("status.nothingTo", "pt-BR").replace("{action}", "copiar")).toMatch(/Nada para/);
  });
});
