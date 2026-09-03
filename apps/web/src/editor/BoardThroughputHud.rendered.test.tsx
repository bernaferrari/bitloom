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

describe("BoardThroughputHud causal workload explanation", () => {
  const base = {
    cps: 0,
    activity: 0,
    gateCount: 4,
    executedCycles: 1,
    basis: "simulated-time" as const,
    demandEligible: true,
    bottleneck: { nodeId: "mux-1", label: "MUX 1", reason: "contention" as const, itemsPerNs: 0 },
  };

  it("reveals the ordered chain and navigates to the existing node inspection path", () => {
    const inspected: string[] = [];
    rendered = renderSolid(() => (
      <BoardThroughputHud
        locale="en"
        visible
        workloadSlice="display-foundry"
        transactionTarget={2}
        onInspectNode={(node) => inspected.push(node)}
        throughput={{
          ...base,
          transactions: {
            acceptedTransactions: [{ causalId: "req-0", channelId: "lane", data: 1, acceptedAtPs: 10 }],
            accepted: 1,
            completed: 0,
            throughputPerNs: 0,
            meanLatencyPs: null,
            offered: 2,
            backpressured: 1,
            backpressureRatio: 0.5,
            backpressuredOffers: [{ causalId: "req-1", channelId: "lane", data: 0, offeredAtPs: 20 }],
          },
        }}
      />
    ));
    (rendered.container.querySelector("[data-throughput-causal] button") as HTMLButtonElement).click();
    expect(rendered.container.querySelector("[data-causal-chain]")?.textContent).toContain("Backpressured offer on lane");
    (rendered.container.querySelector("[data-causal-chain] button") as HTMLButtonElement).click();
    expect(inspected).toEqual(["mux-1"]);
  });

  it("explains transaction backpressure even when topology has no single bottleneck", () => {
    rendered = renderSolid(() => (
      <BoardThroughputHud
        locale="en"
        visible
        workloadSlice="display-foundry"
        transactionTarget={2}
        throughput={{
          ...base,
          bottleneck: undefined,
          transactions: {
            acceptedTransactions: [],
            accepted: 0,
            completed: 0,
            throughputPerNs: 0,
            meanLatencyPs: null,
            offered: 1,
            backpressured: 1,
            backpressureRatio: 1,
            backpressuredOffers: [],
          },
        }}
      />
    ));
    expect(rendered.container.querySelector("[data-throughput-causal]")).not.toBeNull();
  });

  it("shows localized no-data explanation for an enabled workload", () => {
    rendered = renderSolid(() => (
      <BoardThroughputHud
        locale="pt-BR"
        visible
        workloadSlice="display-foundry"
        transactionTarget={2}
        throughput={{ ...base }}
      />
    ));
    expect(rendered.container.querySelector("[data-throughput-causal]")).not.toBeNull();
    (rendered.container.querySelector("[data-throughput-causal] button") as HTMLButtonElement).click();
    expect(rendered.container.querySelector("[data-causal-chain]")?.textContent).toContain("A meta não tem dados");
  });

  it("does not expose a failure explanation when the target is met", () => {
    rendered = renderSolid(() => (
      <BoardThroughputHud
        locale="en"
        visible
        workloadSlice="display-foundry"
        transactionTarget={1}
        throughput={{ ...base, transactions: { acceptedTransactions: [], accepted: 1, completed: 1, throughputPerNs: 1, meanLatencyPs: 0, offered: 1, backpressured: 0, backpressureRatio: 0, backpressuredOffers: [] } }}
      />
    ));
    expect(rendered.container.querySelector("[data-throughput-causal]")).toBeNull();
  });
});
