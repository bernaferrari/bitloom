import { describe, expect, it } from "vitest";
import {
  chromeMetricsCpi,
  chromeSelectedWire,
  chromeWireHintLabel,
  peerScreenCss,
} from "./studioBoardChromeOwner";

describe("studio board chrome leftover", () => {
  it("keeps selected-wire points only when exactly one wire is selected", () => {
    expect(chromeSelectedWire(["w1"], (id) => (id === "w1" ? [0, 0, 8, 0] : null))).toEqual({
      count: 1,
      points: [0, 0, 8, 0],
      id: "w1",
    });
    expect(chromeSelectedWire(["w1", "w2"], () => [0, 0, 8, 0])).toEqual({
      count: 2,
      points: null,
      id: undefined,
    });
  });

  it("uses the connection copy when a preview exists", () => {
    expect(chromeWireHintLabel({ valid: true }, (preview) => (preview.valid ? "ok" : "no"))).toBe(
      "ok",
    );
    expect(chromeWireHintLabel(null, () => "ok")).toBe("");
  });

  it("prefers live CPI and falls back to a factory score", () => {
    expect(
      chromeMetricsCpi({ cpi: 1.2, ipc: 0.8, stalls: 3 }, ["IF", "EX", "WB"], {
        detect: () => "rv32i-pipe5",
        score: () => ({ cpi: 1.4, ipc: 0.7, stalls: 2, title: "pipe", stages: 5 }),
      }),
    ).toEqual({ cpi: 1.2, ipc: 0.8, stalls: 3 });
    expect(
      chromeMetricsCpi(null, ["IF", "EX", "WB"], {
        detect: (labels) => (labels.includes("IF") ? "rv32i-pipe5" : null),
        score: () => ({ cpi: 1.4, ipc: 0.7, stalls: 2, title: "pipe", stages: 5 }),
      }),
    ).toEqual({ cpi: 1.4, ipc: 0.7, stalls: 2, title: "pipe", stages: 5 });
    expect(
      chromeMetricsCpi(null, ["A"], {
        detect: () => null,
        score: () => ({ cpi: 1, ipc: 1, stalls: 0, title: "x", stages: 1 }),
      }),
    ).toBeNull();
  });

  it("maps a world point onto CSS pixels", () => {
    expect(
      peerScreenCss({ x: 10, y: 20 }, (point) => ({ x: point.x * 2, y: point.y * 2 })),
    ).toEqual({
      left: "20px",
      top: "40px",
    });
    expect(peerScreenCss({ x: 10, y: 20 }, null)).toEqual({ left: "0px", top: "0px" });
  });
});
