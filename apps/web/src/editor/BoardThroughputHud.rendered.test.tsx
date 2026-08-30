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
    expect(row?.textContent).toContain("Longest delay path");
    rendered.dispose();
  });
});

describe("BoardThroughputHud restored Crossroads result", () => {
  it("keeps the last measured strategy and demand visible after reload", () => {
    rendered = renderSolid(() => (
      <BoardThroughputHud
        locale="en"
        visible={false}
        throughput={null}
        crossroadsResult={{
          version: 1,
          strategy: "deep-reuse",
          targetDelivered: 4,
          windowPs: 400,
          passed: true,
          message: "Deep reuse cleared the job",
          measurement: {
            architectureId: "sf.factory-crossroads",
            delivered: 4,
            windowPs: 240,
            itemsPerNs: 16.666,
            bottleneckNodeId: "chip:stage",
            bottleneckReason: "critical-path",
          },
        }}
      />
    ));
    const result = rendered.container.querySelector("[data-crossroads-result]");
    expect(result?.getAttribute("data-crossroads-restored")).toBe("1");
    expect(result?.getAttribute("data-crossroads-strategy")).toBe("deep-reuse");
    expect(result?.getAttribute("data-crossroads-delivered")).toBe("4");
    expect(result?.textContent).toContain("Demand met");
    expect(result?.textContent).toContain("240 ps");
  });
});
