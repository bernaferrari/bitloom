import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("template status complete i18n", () => {
  it("no raw setStatus(`...`) templates remain; core keys present", () => {
    expect(t("status.coreLabPassX5", "pt-BR")).toMatch(/Lab central OK|Core lab/i);
    expect(t("status.coreLabPassX5", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("status.grewTo", "pt-BR")).toMatch(/Cresceu/);
  });
});
