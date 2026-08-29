import { describe, expect, it } from "vitest";
import {
  componentInFrame,
  findContractFrame,
  frameMissionId,
  scopeToContractFrame,
  CONTRACT_TYPE,
  DEFAULT_FRAME_SIZE,
} from "./contractFrame";
import type { YComponent, YWire } from "@signal-foundry/collab";
import type { ComponentId } from "@signal-foundry/core";

function comp(
  p: Omit<Partial<YComponent>, "id"> & { id: string; typeId: string; x: number; y: number },
): YComponent {
  return { ...p, id: p.id as ComponentId } as YComponent;
}

describe("contract frames", () => {
  it("reads mission id from code/label", () => {
    expect(
      frameMissionId(comp({ id: "1", typeId: CONTRACT_TYPE, x: 0, y: 0, code: "sf.blink" })),
    ).toBe("sf.blink");
    expect(
      frameMissionId(
        comp({ id: "1", typeId: CONTRACT_TYPE, x: 0, y: 0, label: "contract:sf.and" }),
      ),
    ).toBe("sf.and");
  });

  it("scopes parts inside frame and ignores outside", () => {
    const frame = comp({
      id: "f",
      typeId: CONTRACT_TYPE,
      x: 0,
      y: 0,
      code: "sf.blink",
      label: "First light",
    });
    const inside = comp({ id: "n", typeId: "C-NOT", x: 40, y: 40 });
    const outside = comp({ id: "x", typeId: "C-AND", x: 900, y: 900 });
    const wires: YWire[] = [
      { id: "w1", points: [40, 50, 80, 50] } as YWire,
      { id: "w2", points: [900, 900, 940, 900] } as YWire,
    ];
    const scoped = scopeToContractFrame("sf.blink", [frame, inside, outside], wires, () => ({
      w: 40,
      h: 28,
    }));
    expect(scoped.framed).toBe(true);
    expect(scoped.components.map((c) => c.id)).toEqual(["n"]);
    expect(
      componentInFrame(inside, { x: 0, y: 0, w: DEFAULT_FRAME_SIZE.w, h: DEFAULT_FRAME_SIZE.h }),
    ).toBe(true);
    expect(
      componentInFrame(outside, { x: 0, y: 0, w: DEFAULT_FRAME_SIZE.w, h: DEFAULT_FRAME_SIZE.h }),
    ).toBe(false);
    expect(findContractFrame([frame], "sf.blink")?.id).toBe("f");
  });

  it("free foundry when no frame", () => {
    const a = comp({ id: "a", typeId: "C-NOT", x: 0, y: 0 });
    const scoped = scopeToContractFrame("sf.blink", [a], [], () => ({ w: 40, h: 28 }));
    expect(scoped.framed).toBe(false);
    expect(scoped.components).toHaveLength(1);
  });
});
