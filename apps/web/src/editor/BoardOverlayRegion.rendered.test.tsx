import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardOverlayRegion } from "./BoardOverlayRegion";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardOverlayRegion", () => {
  it("exposes a stable semantic slot without child positioning", () => {
    rendered = renderSolid(() => (
      <BoardOverlayRegion slot="coach-mode" class="test-region">
        <button type="button">Help</button>
      </BoardOverlayRegion>
    ));

    const region = rendered.container.firstElementChild as HTMLElement;
    expect(region.dataset.boardOverlayRegion).toBe("coach-mode");
    expect(region.classList).toContain("cs-board-overlay-region--coach-mode");
    expect(region.classList).toContain("test-region");
    expect(region.querySelector("button")?.textContent).toBe("Help");
    expect(region.getAttribute("style")).toBeNull();
  });
});
