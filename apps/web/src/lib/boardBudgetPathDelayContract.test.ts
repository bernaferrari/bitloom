import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("board budget path delay proxy", () => {
  it("boardBudget delay uses longest path not max single gate only", () => {
    const i = app.indexOf("const boardBudget = createMemo");
    const body = app.slice(i, i + 3500);
    expect(body).toMatch(/Levels-of-logic proxy|longest path/i);
    expect(body).toMatch(/linked\(/);
    // should not be only reduce max DELAY
    expect(body).not.toMatch(/const crit = gates\.reduce\(\(m, g\) => Math\.max\(m, DELAY/);
  });
});
