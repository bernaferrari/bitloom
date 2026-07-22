
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const picker = readFileSync(join(here, "../editor/PathPicker.tsx"), "utf8");

describe("cert-complete path choice handoff", () => {
  it("center toast continues Boolean craft; Quest has full picker", () => {
    expect(app).toMatch(/data-path-choice-toast/);
    expect(app).toMatch(/data-path-continue/);
    expect(app).toMatch(/data-path-pick="logic_only"/);
    expect(app).toMatch(/data-path-see-all/);
    expect(app).toMatch(/chooseArchitecturePath\("logic_only"/);
    expect(app).toMatch(/data-path-continue[\s\S]{0,200}setClearedToast\(null\)/);
    expect(picker).toMatch(/data-path-picker/);
    expect(picker).toMatch(/data-path-enter/);
    expect(picker).toMatch(/data-path-option/);
  });
});
