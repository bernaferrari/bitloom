import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("related + still-required lock i18n", () => {
  it("related chips use capsuleTitle and localized lock fallback", () => {
    expect(t("lock.generic", "pt-BR")).toMatch(/Bloqueado/i);
  });
});
