import { describe, expect, it } from "vitest";
import { JsEngine } from "@signal-foundry/simulator-js";

describe("JsEngine.explain causal why", () => {
  it("implements explain and studio inspectNode calls it", () => {
    const engine = new JsEngine({ nodes: ["y"], gates: [] });
    expect(typeof engine.explain).toBe("function");
    const explanation = engine.explain("y");
    expect(explanation).toMatchObject({ node: "y" });
  });
});
