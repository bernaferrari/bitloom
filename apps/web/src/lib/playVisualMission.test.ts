import { describe, expect, it } from "vitest";
import { createComponentId, createWireId } from "@signal-foundry/core";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { counter4TextbookPlan } from "./firstHour";
import { checkMission } from "./missions";
import { counterDisplayMission } from "./playVisualMission";

function fixture() {
  const io = [
    { typeId: "C-INPUT", x: 80, y: 300, label: "CLK" },
    ...[106, 206, 306, 426].map((y, bit) => ({ typeId: "C-LED", x: 560, y, label: `Q${bit}` })),
  ].map((c) => ({ ...c, id: createComponentId(), rotation: 0 as const }));
  const plan = counter4TextbookPlan(io)!;
  const components: YComponent[] = [
    ...io, ...plan.places.map((c) => ({ ...c, id: createComponentId(), rotation: 0 as const })),
    { id: createComponentId(), typeId: "C-HEXDIG", x: 800, y: 200, label: "Count", rotation: 0 },
  ];
  const wires: YWire[] = plan.wires.map((points) => ({ id: createWireId(), points }));
  const displayWires: YWire[] = io.slice(1).map((c, bit) => ({
    id: createWireId(), points: [{ x: c.x, y: c.y + 14 }, { x: 800, y: 238 - 10 * bit }],
  }));
  return { components, wires, displayWires };
}

describe("live counter display", () => {
  it("checks the display and counter through all 16 digits, both phases, and wrap", () => {
    const f = fixture();
    const result = checkMission(counterDisplayMission(), f.components, [...f.wires, ...f.displayWires]);
    expect(result.ok, result.message).toBe(true);
    expect(result.passed).toBe(33);
    expect(result.rows[29]?.actual).toMatchObject({ H3: "1", H2: "1", H1: "1", H0: "1" });
    expect(result.rows[32]?.actual).toMatchObject({ H3: "0", H2: "0", H1: "0", H0: "0" });
  });
  it("rejects a disconnected display even when the original counter works", () => {
    const f = fixture();
    const result = checkMission(counterDisplayMission(), f.components, f.wires);
    expect(result.ok).toBe(false);
    expect(result.rows[1]?.actual.Q0).toBe("1");
    expect(result.rows[1]?.actual.H0).not.toBe("1");
  });
  it("rejects swapped bit significance", () => {
    const f = fixture();
    const swapped = f.displayWires.map((wire, bit) => ({ ...wire,
      points: [wire.points[0]!, { x: 800, y: 208 + 10 * bit }],
    }));
    const result = checkMission(counterDisplayMission(), f.components, [...f.wires, ...swapped]);
    expect(result.ok).toBe(false);
    expect(result.rows[1]?.actual).toMatchObject({ Q0: "1", H0: "0", H3: "1" });
  });
});
