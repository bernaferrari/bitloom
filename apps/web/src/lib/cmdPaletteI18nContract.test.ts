import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const CMD_KEYS = [
  "cmd.home",
  "cmd.new",
  "cmd.analytics",
  "cmd.toolMove",
  "cmd.toolPlace",
  "cmd.toolWire",
  "cmd.runSim",
  "cmd.debug",
  "cmd.share",
  "cmd.noResults",
] as const;

describe("command palette i18n", () => {
  it("App uses t(cmd.*) labels and shell chrome keys; catalogs define EN+pt-BR", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/App.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    for (const k of CMD_KEYS) {
      expect(app.includes(`t("${k}"`), k).toBe(true);
      expect(i18n.split(`"${k}"`).length, k).toBeGreaterThanOrEqual(3);
    }
    expect(app).toContain('t("shell.commandPaletteAria"');
    expect(app).toContain('t("shell.searchActions"');
    expect(app).not.toMatch(/label:\s*"Go home"/);
    expect(app).not.toContain(">No matches<");
  });
});
