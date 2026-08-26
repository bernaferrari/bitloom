import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("lab coach interactive status i18n", () => {
  it("counter/LUT/capture/voltage status use t keys", () => {
    expect(t("coach.counterSnap", "en")).not.toBe("coach.counterSnap");
    expect(t("coach.counterSnap", "pt-BR")).toMatch(/Contador/);
    expect(t("coach.capturedQ", "pt-BR")).toMatch(/capturado/i);
  });
});
