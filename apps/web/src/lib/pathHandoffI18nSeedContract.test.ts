import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("path handoff i18n + seed", () => {
  it("localizes path.short, force-seeds first lab, auto-opens Quest rail", () => {
    expect(app).toMatch(/pathCopy\(path\.id, localeId\(\), path\)\.short \|\| path\.short/);
    expect(app).not.toMatch(/\{path\.short\} ·/);
    expect(app).toMatch(/openMissionById\(String\(first\), \{ forceSeed: true \}\)/);
    expect(app).toMatch(/After cert, don't leave strangers staring at a closed Quest rail/);
    expect(app).toMatch(/if \(!pathChoiceNeeded\(\)\) return;/);
    expect(app).toMatch(/setInspectorTab\("mission"\);\n\s*setRightOpen\(true\);/);
  });
});
