import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pushGatesTowardCmos, elaborateCodeLine } from "./implementationDepth";

const here = dirname(fileURLToPath(import.meta.url));
const ms = readFileSync(join(here, "minispec.ts"), "utf8");

describe("minispec + CMOS push XNOR", () => {
  it("parses xnor in minispec and warns on CMOS push", () => {
    expect(ms).toMatch(/xnor/);
    expect(ms).toMatch(/~\(a\[i\] \^ b\[i\]\)/);
    const net = elaborateCodeLine("y = a xnor b")!;
    const pushed = pushGatesTowardCmos(net);
    expect(pushed.warnings.join(" ")).toMatch(/XNOR|equality/i);
    expect(pushed.net.gates.some((g) => g.typeId === "C-XNOR")).toBe(true);
  });
});
