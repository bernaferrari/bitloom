import { describe, expect, it } from "vitest";
import { pushGatesTowardCmos, elaborateCodeLine } from "./implementationDepth";

describe("minispec + CMOS push XNOR", () => {
  it("parses xnor in minispec and warns on CMOS push", () => {
    const net = elaborateCodeLine("y = a xnor b")!;
    const pushed = pushGatesTowardCmos(net);
    expect(pushed.warnings.join(" ")).toMatch(/XNOR|equality/i);
    expect(pushed.net.gates.some((gate) => gate.typeId === "C-XNOR")).toBe(true);
  });
});
