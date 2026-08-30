import { describe, expect, it, vi } from "vitest";
import { loadCircuitLibrary, retainReferencedCircuitEntries } from "./circuitLibrary";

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

  it("loads a live chip reference before project-index propagation catches up", async () => {
    const child = { components: [{ id: "not" }], wires: [] };
    const load = vi.fn(async (id: string) => (id === "new-child" ? child : null));

    await expect(
      loadCircuitLibrary({
        circuits: [{ id: "main" }],
        activeCircuitId: "main",
        active: { components: [{ id: "chip" }], wires: [] },
        referencedCircuitIds: ["new-child", "new-child"],
        load,
      }),
    ).resolves.toEqual({
      main: { components: [{ id: "chip" }], wires: [] },
      "new-child": child,
    });
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith("new-child");
  });

  it("retains an already-loaded live chip while persistence is still unavailable", async () => {
    const child = { components: [{ id: "not" }], wires: [] };
    await expect(
      loadCircuitLibrary({
        circuits: [{ id: "main" }],
        activeCircuitId: "main",
        active: { components: [], wires: [] },
        referencedCircuitIds: ["new-child"],
        retained: { "new-child": child },
        load: async () => null,
      }),
    ).resolves.toMatchObject({ "new-child": child });
  });

  it("keeps a newly registered referenced body when an older refresh commits", () => {
    const child = { components: [{ id: "not" }], wires: [] };
    expect(
      retainReferencedCircuitEntries(
        { main: { components: [], wires: [] } },
        { "new-child": child, stale: { components: [], wires: [] } },
        ["new-child"],
      ),
    ).toEqual({ main: { components: [], wires: [] }, "new-child": child });
  });
});
