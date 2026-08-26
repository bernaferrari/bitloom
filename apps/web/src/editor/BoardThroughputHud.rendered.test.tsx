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
    rendered = renderSolid(() => (
      <BoardThroughputHud
        locale="en"
        visible
        throughput={{ cps: 1200, activity: 0.5, gateCount: 4 }}
      />
    ));
    expect(rendered.container.querySelector("[data-throughput-hud]")?.textContent).toContain(
      "1.2k/s",
    );
  });
});

describe("BoardThroughputHud bottleneck row", () => {
  it("renders the localized bottleneck row only when a diagnosis exists", () => {
    const base = {
      cps: 1200,
      activity: 0.5,
      gateCount: 4,
      executedCycles: 1,
      basis: "simulated-time",
      demandEligible: true,
    } as const;
    rendered = renderSolid(() => (
      <BoardThroughputHud locale="en" visible throughput={{ ...base }} />
    ));
    expect(rendered.container.querySelector("[data-throughput-bottleneck]")).toBeNull();
    rendered.dispose();
    rendered = renderSolid(() => (
      <BoardThroughputHud
        locale="en"
        visible
        throughput={{
          ...base,
          bottleneck: { nodeId: "not2", label: "NOT y", reason: "critical-path", itemsPerNs: 3.2 },
        }}
      />
    ));
    const row = rendered.container.querySelector("[data-throughput-bottleneck]");
    expect(row?.textContent).toContain("Bottleneck: NOT y");
    expect(row?.textContent).toContain("longest delay path");
    rendered.dispose();
  });
});
