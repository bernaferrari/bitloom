import { afterEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardThroughputHud } from "./BoardThroughputHud";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardThroughputHud", () => {
  it("keeps the throughput surface hidden until simulation produces a sample", () => {
    rendered = renderSolid(() => <BoardThroughputHud locale="en" visible throughput={null} />);
    expect(rendered.container.querySelector("[data-throughput-hud]")).toBeNull();
    rendered.dispose();
    rendered = renderSolid(() => <BoardThroughputHud locale="en" visible throughput={{ cps: 1200, activity: 0.5, gateCount: 4 }} />);
    expect(rendered.container.querySelector("[data-throughput-hud]")?.textContent).toContain("1.2k/s");
  });
});
