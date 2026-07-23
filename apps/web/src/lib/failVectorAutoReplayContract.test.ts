import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("fail vector auto-replays on Living Device after Test", () => {
  it("runMissionCheck applies failIn drives before refresh sim", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/function applyFailVectorDrives\(/);
    expect(app).toMatch(/function askWhyOnFail\([\s\S]*?applyFailVectorDrives\(/);
    expect(app).toMatch(
      /setFailKind\(result\.budgetFail \? "budget" : "test"\)[\s\S]{0,900}applyFailVectorDrives\(result\.failIn\)/,
    );
    expect(app).toMatch(/applyFailVectorDrives\(result\.failIn\)[\s\S]{0,200}setSimRunning\(true\)/);
    // Why path still shares the helper
    expect(app).toMatch(/function askWhyOnFail[\s\S]{0,1200}inspectNode\(/);
  });
});
