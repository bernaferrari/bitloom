import { describe, expect, it, vi } from "vitest";
import { loadCircuitLibrary } from "./circuitLibrary";

describe("loadCircuitLibrary", () => {
  it("keeps the active snapshot live and skips failed secondary snapshots", async () => {
    const load = vi.fn(async (id: string) =>
      id === "child" ? { components: [{ id: "c" }], wires: [] } : null,
    );
    await expect(
      loadCircuitLibrary({
        circuits: [{ id: "main" }, { id: "child" }, { id: "broken" }],
        activeCircuitId: "main",
        active: { components: [{ id: "live" }], wires: [] },
        load,
      }),
    ).resolves.toEqual({
      main: { components: [{ id: "live" }], wires: [] },
      child: { components: [{ id: "c" }], wires: [] },
    });
    expect(load).toHaveBeenCalledWith("child");
    expect(load).toHaveBeenCalledWith("broken");
  });
});
