import { afterEach, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { focusBoardCanvas } from "./studioBoardActions";

let rendered: RenderedSolid | undefined;
afterEach(() => rendered?.dispose());

it.each(["2d", "3d"])("returns keyboard focus to the active %s canvas", (mode) => {
  let flat!: HTMLCanvasElement;
  let spatial!: HTMLCanvasElement;
  rendered = renderSolid(() => (
    <div data-projection={mode}>
      <canvas ref={flat} tabindex={0} />
      <div class="cs-spatial-layer" data-view-active={mode === "3d" ? "true" : "false"}>
        <canvas ref={spatial} tabindex={0} />
      </div>
      <button type="button">Share</button>
    </div>
  ));
  rendered.container.querySelector("button")!.focus();
  focusBoardCanvas(flat);
  expect(document.activeElement).toBe(mode === "3d" ? spatial : flat);
});
