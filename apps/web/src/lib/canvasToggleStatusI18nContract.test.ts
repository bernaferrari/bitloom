import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("canvas toggle + import status i18n", () => {
  it("grid/guides/flow/import/sound statuses use t()", () => {
    expect(t("status.gridOn", "en")).not.toBe("status.gridOn");
    expect(t("status.gridOn", "pt-BR")).toMatch(/Grade/);
    expect(t("status.blueprintDeskOffline", "pt-BR")).toMatch(/esqueleto|offline/i);
  });
});
