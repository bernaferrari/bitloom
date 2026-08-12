import { describe, expect, it } from "vitest";
import { buildConnectivityNets } from "./connectivity";

describe("persisted connectivity", () => {
  it("does not connect a geometric crossing without a junction", () => {
    const nets = buildConnectivityNets([
      { id: "horizontal", start: { componentId: "a", pinId: "out", role: "source" } },
      { id: "vertical", start: { componentId: "b", pinId: "out", role: "source" } },
    ]);
    expect(nets).toHaveLength(2);
  });

  it("joins wires only through an explicit persisted junction", () => {
    const nets = buildConnectivityNets(
      [
        { id: "left", start: { componentId: "a", pinId: "out", role: "source" } },
        { id: "right", end: { componentId: "b", pinId: "in", role: "target" } },
      ],
      [{ id: "j1", wireIds: ["left", "right"] }],
    );
    expect(nets).toHaveLength(1);
    expect(nets[0]).toMatchObject({ wireIds: ["left", "right"], junctionIds: ["j1"] });
    expect(nets[0]?.endpoints).toHaveLength(2);
  });
});
