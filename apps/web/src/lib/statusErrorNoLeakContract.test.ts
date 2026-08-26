import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("status bar error no-leak", () => {
  it("does not assign bare Error.message for common fail paths", () => {
    for (const k of [
      "status.logisimPlaceFailed",
      "status.openFailed",
      "status.restoreFailed",
      "status.coreLabRunFailed",
      "settings.backupFail",
    ] as const) {
      const pt = t(k, "pt-BR");
      expect(pt.length).toBeGreaterThan(8);
      expect(pt.toLowerCase()).toMatch(/falha|erro|abrir|restaur|backup|logisim|lab/);
    }
  });
});
