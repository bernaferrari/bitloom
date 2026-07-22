import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("reset forceSeed + stamp/pathLockedLab i18n", () => {
  it("resets into seeded First light and localizes stamp/path step titles", () => {
    expect(app).toMatch(/function resetAllProgress/);
    expect(app).toMatch(/openMissionById\(MISSIONS\[0\]\?\.id \|\| "sf\.blink", \{ forceSeed: true \}\)/);
    expect(app).toMatch(/status\.stampName/);
    expect(app).not.toMatch(/`Stamp \$\{/);
    expect(app).toMatch(/pathLockedLab[\s\S]{0,80}?capsuleTitle\(step/);
    expect(t("status.stampName", "en")).toMatch(/Stamp/);
    expect(t("status.stampName", "pt-BR")).toMatch(/Carimbo/);
  });
});
