import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("offline/gamepad banner i18n", () => {
  it("offline and controller banners use t()", () => {
    expect(t("banner.offline", "en")).not.toBe("banner.offline");
    expect(t("banner.offline", "pt-BR")).toMatch(/Offline/);
    expect(t("banner.deckHint", "pt-BR")).toMatch(/Deck/);
  });
});
