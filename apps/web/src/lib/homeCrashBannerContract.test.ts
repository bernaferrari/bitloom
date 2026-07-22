import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("home crash recovery banner", () => {
  it("Home shows last crash with dismiss/reset and App offline/analytics are i18n", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const home = readFileSync(join(root, "src/pages/HomePage.tsx"), "utf8");
    const app = readFileSync(join(root, "src/App.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    const tel = readFileSync(join(root, "src/lib/telemetry.ts"), "utf8");
    expect(home).toContain("loadCrashes");
    expect(home).toContain('data-home-crash');
    expect(home).toContain('t("home.crashTitle"');
    expect(home).toContain("data-home-crash-dismiss");
    expect(home).toContain("data-home-crash-reset");
    expect(home).toContain('resetLocalProgress("progress")');
    expect(app).toContain('t("banner.offline"');
    expect(app).toContain('t("shell.analytics"');
    expect(app).not.toMatch(/>\s*Offline\s*</);
    expect(app).not.toMatch(/>\s*Analytics\s*</);
    for (const k of ["home.crashTitle", "home.crashBody", "home.crashDismiss", "home.crashReset", "shell.analytics"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(tel).toContain("export function loadCrashes");
  });
});
