import { describe, expect, it } from "vitest";
import { RV32I_SINGLE } from "../../lib/cpuFactoriesMulti";
import { factoryPlacementCommand } from "./factoryPlacement";

describe("factory placement command", () => {
  it("preserves the sheet topology and makes it one batch", () => {
    const command = factoryPlacementCommand(RV32I_SINGLE, "L1");
    expect(command.type).toBe("batch");
    expect(command.commands).toHaveLength(RV32I_SINGLE.blocks.length + RV32I_SINGLE.wires.length);
    expect(command.commands[0]).toMatchObject({
      type: "component.place",
      typeId: RV32I_SINGLE.blocks[0]?.typeId,
      options: { layerId: "L1" },
    });
    expect(command.commands.at(-1)).toMatchObject({
      type: "wire.add",
      options: { layerId: "L1" },
    });
  });
});
