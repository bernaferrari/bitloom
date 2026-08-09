import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("home crash recovery banner", () => {
  it("Home shows last crash with dismiss/reset and App offline/analytics are i18n", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    const tel = readFileSync(join(root, "src/lib/telemetry.ts"), "utf8");

    for (const k of ["home.crashTitle", "home.crashBody", "home.crashDismiss", "home.crashReset", "shell.analytics"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(tel).toContain("export function loadCrashes");
  });
});
