import { describe, expect, it } from "vitest";
import { alignmentGuides, smartSpacingGuides, snapMoveToAlignment } from "./alignment";
import { connectedWireIds, growConnectedSelection, wireIdAtPoint } from "./connectivity";
import {
  createSelectionClipboard,
  pasteBaseForLocation,
  pasteSelectionCommands,
} from "./clipboard";
import {
  componentIdsAtPoint,
  junctionIdAtPoint,
  nearestPinAtPoint,
  screenPixelsToWorldDistance,
} from "./hitTesting";
import {
  alignSelectionCommands,
  distributeSelectionCommands,
  mirrorSelectionCommands,
  rotateSelectionCommands,
} from "./transforms";

const size = () => ({ w: 20, h: 20 });

describe("selection kernels", () => {
  it("snaps movement and exposes alignment guides", () => {
    const components = [
      { id: "moving", x: 1, y: 0 },
      { id: "target", x: 50, y: 0 },
    ];
    expect(alignmentGuides(["moving"], components, size)).toContainEqual({ kind: "y", value: 0 });
    expect(
      snapMoveToAlignment(
        ["moving"],
        { moving: { x: 1, y: 0 } },
        { x: 0, y: 0 },
        { x: 48, y: 0 },
        components,
        size,
      ).dx,
    ).toBe(49);
  });

  it("emits smart-spacing preview lines when gaps match", () => {
    const components = [
      { id: "left", x: 0, y: 0 },
      { id: "moving", x: 40, y: 0 },
      { id: "right", x: 80, y: 0 },
    ];
    const guides = smartSpacingGuides(["moving"], components, size);
    expect(guides).toEqual([
      { kind: "line", x1: 20, y1: 10, x2: 40, y2: 10 },
      { kind: "line", x1: 60, y1: 10, x2: 80, y2: 10 },
    ]);
    expect(
      snapMoveToAlignment(
        ["moving"],
        { moving: { x: 40, y: 0 } },
        { x: 40, y: 0 },
        { x: 40, y: 0 },
        components,
        size,
      ).guides.some((guide) => guide.kind === "line"),
    ).toBe(true);
  });

  it("grows through wire endpoints and hit-tests segments", () => {
    const owners = [
      { id: "a", pins: [{ x: 0, y: 0 }] },
      { id: "b", pins: [{ x: 100, y: 0 }] },
    ];
    const wires = [{ id: "wire", points: [0, 0, 100, 0] }];
    expect(connectedWireIds(["a"], owners, wires)).toEqual(["wire"]);
    expect(growConnectedSelection(["a"], [], owners, wires)).toEqual({
      componentIds: ["a", "b"],
      wireIds: ["wire"],
    });
    expect(
      connectedWireIds(
        ["a"],
        owners,
        [
          { id: "a-wire", points: [0, 0, 10, 0] },
          { id: "b-wire", points: [100, 100, 110, 100] },
        ],
        10,
        [{ wireIds: ["a-wire", "b-wire"] }],
      ),
    ).toEqual(["a-wire", "b-wire"]);
    expect(wireIdAtPoint({ x: 50, y: 3 }, wires)).toBe("wire");
  });

  it("builds clipboard paste as one batch-ready command list", () => {
    const clipboard = createSelectionClipboard(
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0 },
        { id: "b", typeId: "C-OUTPUT", x: 100, y: 0 },
      ],
      [{ id: "wire", points: [0, 0, 100, 0] }],
      [
        { id: "a", pins: [{ x: 0, y: 0 }] },
        { id: "b", pins: [{ x: 100, y: 0 }] },
      ],
      1,
    )!;
    const paste = pasteSelectionCommands(clipboard, { x: 20, y: 40 });
    expect(paste.componentIds).toHaveLength(2);
    expect(paste.commands.map((command) => command.type)).toEqual([
      "component.place",
      "component.place",
      "wire.add",
    ]);
    expect(
      pasteBaseForLocation(clipboard, {
        inPlace: false,
        lastPointer: null,
        canvasCenter: { x: 217, y: 163 },
        grid: 10,
      }),
    ).toEqual({ x: 220, y: 160 });
    expect(
      pasteBaseForLocation(clipboard, {
        inPlace: false,
        lastPointer: { x: 82, y: 49 },
        canvasCenter: { x: 217, y: 163 },
        grid: 10,
      }),
    ).toEqual({ x: 80, y: 50 });
  });

  it("preserves a reusable chip reference through copy and paste", () => {
    const clipboard = createSelectionClipboard(
      [
        {
          id: "chip",
          typeId: "C-SUBCIRCUIT",
          x: 40,
          y: 60,
          label: "Inverter",
          refCircuitId: "child-inverter",
        },
      ],
      [],
      [],
      1,
    )!;

    expect(clipboard.comps[0]).toMatchObject({ refCircuitId: "child-inverter" });
    expect(pasteSelectionCommands(clipboard, { x: 80, y: 100 }).commands[0]).toMatchObject({
      type: "component.place",
      options: { refCircuitId: "child-inverter" },
    });
  });

  it("generates deterministic transform commands", () => {
    const components = [
      { id: "a", x: 0, y: 0, rotation: 0 },
      { id: "b", x: 100, y: 40, rotation: 90 },
      { id: "c", x: 40, y: 20, rotation: 0 },
    ];
    expect(mirrorSelectionCommands(components.slice(0, 2), "h", size)).toHaveLength(3);
    expect(rotateSelectionCommands(components.slice(0, 2), 90, 10, size)).toHaveLength(4);
    expect(
      alignSelectionCommands(components, "left", size).every(
        (command) => command.type === "component.move" && command.position.x === 0,
      ),
    ).toBe(true);
    expect(distributeSelectionCommands(components, "h", size)).toHaveLength(1);
  });

  it("distributes equal visual gaps for differently sized components", () => {
    const components = [
      { id: "a", x: 0, y: 0, w: 20 },
      { id: "b", x: 35, y: 0, w: 40 },
      { id: "c", x: 120, y: 0, w: 20 },
    ];
    expect(
      distributeSelectionCommands(components, "h", (component) => ({ w: component.w, h: 20 })),
    ).toEqual([{ type: "component.move", id: "b", position: { x: 50, y: 0 } }]);
  });

  it("hit-tests topmost components and preferred pins", () => {
    expect(
      componentIdsAtPoint({ x: 5, y: 5 }, [
        { id: "bottom", x: 0, y: 0, width: 20, height: 20 },
        { id: "top", x: 0, y: 0, width: 20, height: 20 },
      ]),
    ).toEqual(["top", "bottom"]);
    expect(
      nearestPinAtPoint(
        { x: 5, y: 0 },
        [
          {
            id: "gate",
            pins: [
              { id: "a", x: 0, y: 0, dir: "in" },
              { id: "y", x: 10, y: 0, dir: "out" },
            ],
          },
        ],
        20,
        "out",
      )?.pinId,
    ).toBe("y");
    expect(
      nearestPinAtPoint(
        { x: 0, y: 0 },
        [
          {
            id: "gate",
            pins: [
              { id: "near-input", x: 2, y: 0, dir: "in" },
              { id: "far-output", x: 40, y: 0, dir: "out" },
            ],
          },
        ],
        10,
        "out",
      )?.pinId,
    ).toBe("near-input");
    expect(screenPixelsToWorldDistance(28, 0.5)).toBe(56);
    expect(screenPixelsToWorldDistance(28, 2)).toBe(14);
    expect(junctionIdAtPoint({ x: 20, y: 10 }, [{ id: "j1", x: 20, y: 10 }], 8)).toBe("j1");
    expect(junctionIdAtPoint({ x: 40, y: 40 }, [{ id: "j1", x: 20, y: 10 }], 8)).toBeNull();
  });
});
