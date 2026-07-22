import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("status bar error no-leak", () => {
  it("does not assign bare Error.message for common fail paths", () => {
    const bare =
      /setStatus\(\s*(?:e|err) instanceof Error \? (?:e|err)\.message : t\("(status\.(?:logisimPlaceFailed|openFailed|restoreFailed|coreLabRunFailed|coreRunFailed)|settings\.backupFail)"/g;
    expect(app.match(bare) ?? []).toEqual([]);
    // localized fallbacks exist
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
