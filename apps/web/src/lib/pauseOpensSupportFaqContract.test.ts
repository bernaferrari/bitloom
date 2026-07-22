import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("pause/keymap Settings auto-expands Support FAQ", () => {
  it("wires settingsSupportOpen from pause and ? keymap and scrolls it into view", () => {
    expect(app).toMatch(/settingsSupportOpen/);
    expect(app).toMatch(/data-pause-settings[\s\S]*setSettingsSupportOpen\(true\)/);
    expect(app).toMatch(/e\.key === "\?"[\s\S]*setSettingsSupportOpen\(true\)[\s\S]*setSettingsOpen\(true\)/);
    expect(app).toMatch(/data-settings-support[\s\S]*open=\{settingsSupportOpen\(\)/);
    expect(app).toMatch(/onToggle/);
    expect(app).toMatch(/if \(!settingsOpen\(\)\)/);
    expect(app).toMatch(/setSettingsSupportOpen\(false\)/);
    expect(app).toMatch(/\[data-settings-support\][\s\S]*scrollIntoView/);
    expect(app).toMatch(/prefers-reduced-motion:\s*reduce/);
  });
});
