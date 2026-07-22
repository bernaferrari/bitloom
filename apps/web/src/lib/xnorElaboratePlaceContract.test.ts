import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { elaborateExpr } from "./implementationDepth";
import { generateMinispec } from "./minispec";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const panel = readFileSync(join(here, "../editor/CmosForgePanel.tsx"), "utf8");
const ms = readFileSync(join(here, "minispec.ts"), "utf8");

describe("XOR/XNOR elaborate-place path", () => {
  it("types placeElaboratedNet for xor/xnor and ships vecXnor minispec", () => {
    expect(app).toMatch(/placeElaboratedNet\(kind:.*xnor/);
    expect(panel).toMatch(/onElaboratePlace\?:.*xnor/);
    expect(panel).toMatch(/\["not".*xnor"\]/);
    const net = elaborateExpr({ kind: "xnor", a: "A", b: "B" });
    expect(net.gates.some((g) => g.typeId === "C-XNOR")).toBe(true);
    const src = generateMinispec({ name: "vecXnor", width: 8, op: "xnor", style: "generate" });
    expect(src).toMatch(/~\(a\[i\] \^ b\[i\]\)/);
    expect(ms).toMatch(/vecXnor/);
  });
});
