import { describe, expect, it } from "vitest";
import {
  dockTimedClass,
  dockToolPressed,
  dockToolTitle,
  moreMenuId,
} from "./canvasToolDockRailModel";

describe("canvas tool dock leftovers", () => {
  it("keeps tool title, pressed state, timed class, and more-menu id", () => {
    expect(dockToolTitle("Move", "V")).toBe("Move (V)");
    expect(dockToolPressed("select", "select", false)).toBe(true);
    expect(dockToolPressed("select", "select", true)).toBe(false);
    expect(dockTimedClass(true)["text-sky-300"]).toBe(true);
    expect(moreMenuId()).toBe("canvas-tool-dock-more-menu");
  });
});
