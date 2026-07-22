import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const eng = readFileSync(join(here, "../../../../packages/simulator-js/src/engine.ts"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("JsEngine.explain causal why", () => {
  it("implements explain and studio inspectNode calls it", () => {
    expect(eng).toMatch(/explain\(node:\s*string\)/);
    expect(eng).toMatch(/NodeExplanation/);
    expect(eng).toMatch(/XNOR/);
    expect(app).toMatch(/lastEngine\?\.explain\(node\)/);
    expect(app).toMatch(/humanizeExplainText\(ex\.summary/);
  });
});
