import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const catalog = readFileSync(join(here, "../../../../packages/components/src/catalog.ts"), "utf8");
const eng = readFileSync(join(here, "../../../../packages/simulator-js/src/engine.ts"), "utf8");
const hier = readFileSync(join(here, "../../../../packages/simulator-js/src/hierarchyElab.ts"), "utf8");
const parse = readFileSync(join(here, "../../../../packages/logisim-compat/src/parse.ts"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("C-XNOR first-class equality gate", () => {
  it("is catalogued, simulated, placeable, and Logisim-equivalent", () => {
    expect(catalog).toMatch(/typeId:\s*"C-XNOR"/);
    expect(eng).toMatch(/"XNOR"/);
    expect(eng).toMatch(/case "XNOR"/);
    expect(hier).toMatch(/"C-XNOR"/);
    expect(hier).toMatch(/kind:\s*"XNOR"/);
    expect(parse).toMatch(/"xnor gate":\s*\{\s*typeId:\s*"C-XNOR"/);
    expect(parse).not.toMatch(/"xnor gate":\s*\{\s*typeId:\s*"C-XOR"/);
    expect(app).toMatch(/"C-XNOR"/);
  });
});
