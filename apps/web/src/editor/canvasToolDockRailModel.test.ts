import { describe, expect, it } from "vitest";
import {
  dockTimedClass,
  dockToolChipLabel,
  dockToolLabel,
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

  it("keeps narrow-dock chip labels short in both locales", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["select", "place", "wire", "pan"] as const) {
        const label = dockToolChipLabel(locale, id);
        expect(label.length, `${locale}/${id}`).toBeGreaterThan(0);
        // Chips share a row with icons; they must never inherit the long aria sentences.
        expect(label.length, `${locale}/${id}`).toBeLessThanOrEqual(10);
        expect(label, `${locale}/${id}`).not.toMatch(/[.:·]/);
      }
    }
    expect(dockToolChipLabel("en", "wire")).not.toBe(dockToolChipLabel("pt-BR", "wire"));
  });

  it("keeps accessible tool names action-only and leaves shortcuts to the title", () => {
    expect(dockToolLabel("en", "wire", "dock.wire")).toBe("Wire");
    expect(dockToolLabel("en", "place", "dock.place")).toBe("Place");
  });
});
