import { describe, expect, it, vi } from "vitest";
import {
  createStudioPaletteDropAction,
  type StudioPaletteDropPorts,
} from "./studioPaletteDropAction";

function ports(overrides: Partial<StudioPaletteDropPorts> = {}) {
  const focus = vi.fn();
  const placePart = vi.fn(() => "placed-part");
  const actions: string[] = [];
  const value: StudioPaletteDropPorts = {
    renderer: () => ({
      clientToScreen: (x, y) => ({ x, y }),
      getCamera: () => ({ x: 0, y: 0, zoom: 1 }),
    }),
    canvas: () => ({
      focus,
      getBoundingClientRect: () => ({ left: 0, right: 800, top: 0, bottom: 600 }) as DOMRect,
    }),
    activeLayerId: () => "L1",
    locale: () => "en",
    placePart,
    choosePlaceType: () => actions.push("choose"),
    selectPart: () => actions.push("select"),
    returnToSelect: () => actions.push("tool"),
    revealProperties: () => actions.push("properties"),
    markBoardPopulated: () => actions.push("populated"),
    setStatus: () => actions.push("status"),
    trackPlace: () => actions.push("track"),
    refresh: () => actions.push("refresh"),
    ...overrides,
  };
  return { actions, focus, placePart, value };
}

describe("createStudioPaletteDropAction", () => {
  it("places, selects, reveals, announces, and focuses one dropped part", async () => {
    const setup = ports();
    const drop = createStudioPaletteDropAction(setup.value);

    expect(drop("C-NOT", { clientX: 103, clientY: 97, pointerType: "mouse" })).toBe(true);
    expect(setup.placePart).toHaveBeenCalledWith("C-NOT", { x: 100, y: 100 }, "L1");
    expect(setup.actions).toEqual([
      "choose",
      "select",
      "tool",
      "populated",
      "properties",
      "status",
      "track",
      "refresh",
    ]);
    await Promise.resolve();
    expect(setup.focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("rejects drops outside the canvas without mutating the document", () => {
    const setup = ports();
    const drop = createStudioPaletteDropAction(setup.value);

    expect(drop("C-NOT", { clientX: 900, clientY: 700, pointerType: "mouse" })).toBe(false);
    expect(setup.placePart).not.toHaveBeenCalled();
    expect(setup.actions).toEqual([]);
  });
});
