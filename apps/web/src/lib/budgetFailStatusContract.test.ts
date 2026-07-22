import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("budgetFail status branch", () => {
  it("uses full budgetFail property for over-budget status (not truncated budgetF)", () => {
    expect(app).toMatch(/result\.budgetFail\s*\?/);
    expect(app).toMatch(/status\.overBudget/);
    // truncated identifier must not remain
    expect(app).not.toMatch(/result\.budgetF\b/);
    expect(app).not.toMatch(/budgetF(?!ail)/);
    // fail kind still branches on budgetFail
    expect(app).toMatch(/setFailKind\(result\.budgetFail \? "budget" : "test"\)/);
  });
});
