import { describe, expect, it } from "vitest";
import { clearCircuitCommand } from "./clearCircuit";

describe("clear circuit command", () => {
  it("deletes junctions before wires and components", () => {
    expect(
      clearCircuitCommand({ componentIds: ["c1"], wireIds: ["w1"], junctionIds: ["j1"] }),
    ).toEqual({
      type: "batch",
      commands: [
        { type: "junction.delete", id: "j1" },
        { type: "wire.delete", id: "w1" },
        { type: "component.delete", id: "c1" },
      ],
    });
  });
});
