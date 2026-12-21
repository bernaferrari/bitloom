import { it, expect } from "vitest";
import { G } from "../model/types";
import {
  addClockRuns,
  clockClearances,
  crossingCut,
  fitTunnel,
  groupTunnels,
  CLOCK_TICK_WIDTH,
} from "./wireTunnels";

it.each([0.35, 0.72, 1, 1.42, 2.35, 3.65])("aligns the cut to device pixels at zoom %s", (zoom) => {
  const camera = { x: -35.183, zoom };
  for (const dpr of [1, 1.25, 2]) {
    const { left, width } = crossingCut(40, 2, 5.2, false, camera, dpr);
    expect(left).toBeLessThan(40 - 2.6);
    expect(left + width).toBeGreaterThan(40 + 2.6);
    for (const x of [left, left + width]) {
      const px = (x - camera.x) * zoom * dpr;
      expect(px).toBeCloseTo(Math.round(px));
    }
  }
});

it("keeps tight crossings distinct and clears clock ticks", () => {
  for (const zoom of [0.5, 1, 2, 3]) {
    const over = Math.min(3.76, 4 / zoom);
    const { width, depth } = crossingCut(30, over, 2, true, { x: 0, zoom }, 2);
    expect(width).toBeGreaterThan(CLOCK_TICK_WIDTH);
    expect(depth * 2).toBeLessThan(G - 2);
    expect((depth - over / 2) * zoom).toBeGreaterThan(0.8);
    expect((depth - over / 2) * zoom).toBeLessThan(3.1);
  }
});

it("keeps clock ticks off bends and in phase when the route reverses", () => {
  const points = [
    { x: 0, y: 20 },
    { x: 60, y: 20 },
    { x: 60, y: 100 },
  ];
  const runs = (pts: typeof points) => {
    const lines: number[][] = [];
    addClockRuns(
      {
        moveTo: (x, y) => lines.push([x, y]),
        lineTo: (x, y) => lines.at(-1)!.push(x, y),
      },
      pts,
    );
    return lines;
  };
  expect(runs(points)).toEqual([
    [4.5, 20, 47, 20],
    [60, 44.5, 60, 96],
  ]);
  expect(runs([...points].reverse()).reverse()).toEqual(runs(points));
});

it("omits ticks at forks and crossings without shifting later ticks", () => {
  const lines: number[][] = [];
  const path = {
    moveTo: (x: number, y: number) => lines.push([x, y]),
    lineTo: (x: number, y: number) => lines.at(-1)!.push(x, y),
  };
  const clearances = clockClearances([{ x: 3, y: 0 }], [{ x: 0, y: 4 }]);
  addClockRuns(path, [{ x: 100, y: 0 }, { x: 0, y: 0 }], clearances);
  addClockRuns(path, [{ x: 0, y: 0 }, { x: 0, y: 100 }], clearances);
  expect(lines).toEqual([
    [4.5, 0, 24.5, 0],
    [44.5, 0, 96, 0],
    [0, 4.5, 0, 44.5],
    [0, 64.5, 0, 96],
  ]);
});

it("only trims the tunnel lip next to a bend, in either route direction", () => {
  const pts = [
    { x: 0, y: 0 },
    { x: 40, y: 0 },
    { x: 40, y: 100 },
    { x: 80, y: 100 },
  ];
  for (const points of [pts, [...pts].reverse()]) {
    expect(fitTunnel(points, 40, 10, 2, 1)).toBeNull();
    expect(fitTunnel(points, 40, 20, 2, 1)).toEqual({ top: 15, bottom: 25.5 });
    expect(fitTunnel(points, 40, 50, 2, 1)).toEqual({ top: 44.5, bottom: 55.5 });
    expect(fitTunnel(points, 40, 80, 2, 1)).toEqual({ top: 74.5, bottom: 85 });
  }
});

it("leaves room for a pin and accounts for a tight adjoining bend", () => {
  const vertical = [{ x: 40, y: 0 }, { x: 40, y: 100 }];
  expect(fitTunnel(vertical, 40, 10, 2, 2)).toBeNull();
  expect(fitTunnel([{ x: 30, y: 0 }, ...vertical], 40, 10, 1.5, 2.5)).toEqual({
    top: 6.92,
    bottom: 13.5,
  });
});

it("drops the mouth when its rim would touch the upper wire", () => {
  const corner = [{ x: 30, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 100 }];
  expect(fitTunnel(corner, 40, 10, 1.5, 2)).toBeNull();
});

it("keeps a shared trunk clear where another wire rounds into the fork", () => {
  const trunk = [{ x: 40, y: 0 }, { x: 40, y: 100 }];
  const fork = [{ x: 4, y: 5 }];
  expect(fitTunnel(trunk, 40, 40, 2, 2, fork)).toBeNull();
  expect(fitTunnel(trunk, 40, 60, 2, 2, fork)).toBeNull();
  expect(fitTunnel(trunk, 40, 70, 2, 2, fork)).toEqual({ top: 65.5, bottom: 74.5 });
});

it("shares one recessed span across parallel tracks without swallowing bends or junctions", () => {
  const pts = [
    { x: 4, y: 0 },
    { x: 4, y: 10 },
  ];
  const routes = new Map([["a", { pts }]]);
  const tunnel = (y: number) => ({
    wire: "a",
    x: 40,
    top: y - 6,
    bottom: y + 6,
    radius: 2,
    color: "#217",
    active: false,
    left: 37,
    width: 6,
  });
  for (const points of [pts, [...pts].reverse()]) {
    expect(
      groupTunnels(
        [tunnel(70), tunnel(30), tunnel(50)],
        1.7,
        new Map([["a", { pts: points }]]),
        [],
      ),
    ).toEqual([{ ...tunnel(30), bottom: 76 }]);
  }
  expect(groupTunnels([tunnel(30), tunnel(50)], 1, routes, [{ x: 4, y: 4 }])).toHaveLength(2);
  expect(groupTunnels([tunnel(30), tunnel(70)], 1, routes, [])).toHaveLength(2);
  expect(groupTunnels([tunnel(30), { ...tunnel(50), wire: "b" }], 1, routes, [])).toHaveLength(2);
});
