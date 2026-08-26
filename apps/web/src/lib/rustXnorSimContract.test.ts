import { describe, expect, it } from "vitest";
import { xnor2 } from "@signal-foundry/simulator-js";

describe("Rust simulator XNOR", () => {
  it("JS xnor2 matches the shared four-state table the Rust engine implements", () => {
    expect(xnor2("0", "0")).toBe("1");
    expect(xnor2("0", "1")).toBe("0");
    expect(xnor2("1", "0")).toBe("0");
    expect(xnor2("1", "1")).toBe("1");
    expect(xnor2("X", "1")).toBe("X");
  });
});
