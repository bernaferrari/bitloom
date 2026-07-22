import { describe, expect, it } from "vitest";
import { AgentRuntime } from "./runtime";
import { parseToolCall } from "./tools";

describe("typed tools", () => {
  it("parses place_component", () => {
    const call = parseToolCall({
      name: "place_component",
      args: { typeId: "C-AND", x: 1, y: 2 },
    });
    expect(call.name).toBe("place_component");
  });

  it("builder can place; reviewer cannot", () => {
    const builder = new AgentRuntime("builder");
    const id = builder.execute({
      name: "place_component",
      args: { typeId: "C-NOT", x: 0, y: 0 },
    }) as { id: string };
    expect(id.id).toMatch(/^cs_/);

    const reviewer = new AgentRuntime("reviewer");
    expect(() =>
      reviewer.execute({
        name: "place_component",
        args: { typeId: "C-NOT", x: 0, y: 0 },
      }),
    ).toThrow(/permission denied/);
  });
});
