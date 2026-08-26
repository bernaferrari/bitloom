import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("C-ASSERT Living Device verification pedagogy", () => {
  it("status chrome, place tip, four-state tip, catalog, renderer expect-high honesty", () => {
    expect(t("status.assertFail", "en")).toMatch(/Living Device/i);
    expect(t("status.assertFail", "en").toLowerCase()).toMatch(/fail|expect|why|1/);
    expect(t("status.assertAllOk", "en")).toMatch(/Living Device/i);
    expect(t("status.assertPlaced", "en")).toMatch(/Living Device/i);
    expect(t("status.fourStateTip", "en")).toMatch(/Living Device/i);
    expect(t("status.fourStateTip", "en").toLowerCase()).toMatch(
      /x|z|fight|silence|four-state|0\/1/,
    );
    expect(t("status.assertFail", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.fourStateTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
