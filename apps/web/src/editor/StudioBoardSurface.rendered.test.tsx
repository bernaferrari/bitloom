import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioBoardSurface } from "./StudioBoardSurface";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("StudioBoardSurface", () => {
  it("keeps board metadata and pointer dismissal at the composition boundary", () => {
    const onPointerDown = vi.fn();
    rendered = renderSolid(() => (
      <StudioBoardSurface stampMode wireMode onPointerDown={onPointerDown}>
        <button type="button" data-board-child>
          Child surface
        </button>
      </StudioBoardSurface>
    ));

    const board = rendered.container.querySelector<HTMLElement>("[data-board-surface]");
    expect(board?.getAttribute("data-stamp-mode")).toBe("1");
    expect(board?.getAttribute("data-wire-mode")).toBe("1");
    expect(board?.querySelector("[data-board-child]")).toBeTruthy();

    board?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(onPointerDown).toHaveBeenCalledOnce();
  });
});
